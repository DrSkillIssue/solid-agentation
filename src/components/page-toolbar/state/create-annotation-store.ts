import { createSignal, createMemo, batch, type Accessor } from "solid-js"
import type { Annotation, AgentationProps, ToolbarSettings } from "../../../types"
import { loadAnnotations, saveAnnotations, getStorageKey } from "../../../utils/storage"
import {
  getNearbyText,
  getFullElementPath,
  getAccessibilityInfo,
  getForensicComputedStyles,
  getNearbyElements,
} from "../../../utils/element-identification"
import { generateOutput } from "../utils/output-generator"
import type { PendingAnnotation, AnnotationStore } from "../types"

export function createAnnotationStore(
  pathname: string,
  settings: Accessor<ToolbarSettings>,
  props: AgentationProps
): AnnotationStore {
  const [annotations, setAnnotations] = createSignal<Annotation[]>([])
  const [pendingAnnotation, setPendingAnnotation] = createSignal<PendingAnnotation | null>(null)
  const [editingAnnotation, setEditingAnnotation] = createSignal<Annotation | null>(null)
  const [copied, setCopied] = createSignal(false)
  const [isClearing, setIsClearing] = createSignal(false)
  const [hoveredMarkerId, setHoveredMarkerId] = createSignal<string | null>(null)
  const [deletingMarkerId, setDeletingMarkerId] = createSignal<string | null>(null)
  const [renumberFrom, setRenumberFrom] = createSignal<number | null>(null)
  const [animatedMarkers, setAnimatedMarkers] = createSignal<Set<string>>(new Set())
  const [exitingMarkers, setExitingMarkers] = createSignal<Set<string>>(new Set())
  const [pendingExiting, setPendingExiting] = createSignal(false)
  const [editExiting, setEditExiting] = createSignal(false)

  const recentlyAddedIdRef: { current: string | null } = { current: null }

  const annotationsCount = createMemo(() => annotations().length)
  const hasAnnotations = createMemo(() => annotationsCount() > 0)

  const classified = createMemo(() => {
    const anns = annotations()
    const exiting = exitingMarkers()
    const indexMap = new Map<string, number>()
    const idMap = new Map<string, Annotation>()
    const normal: Annotation[] = []
    const fixed: Annotation[] = []
    const exitingNormal: Annotation[] = []

    for (let i = 0; i < anns.length; i++) {
      const a = anns[i]
      indexMap.set(a.id, i)
      idMap.set(a.id, a)

      if (exiting.has(a.id)) {
        if (!a.isFixed) exitingNormal.push(a)
      } else if (a.isFixed) {
        fixed.push(a)
      } else {
        normal.push(a)
      }
    }

    return { normal, fixed, exitingNormal, indexMap, idMap }
  })

  const normalMarkers = createMemo(() => classified().normal)
  const fixedMarkers = createMemo(() => classified().fixed)
  const exitingNormalMarkers = createMemo(() => classified().exitingNormal)
  const annotationIndexMap = createMemo(() => classified().indexMap)
  const annotationById = createMemo(() => classified().idMap)

  function loadStored() {
    setAnnotations(loadAnnotations<Annotation>(pathname))
  }

  function persistAnnotations(anns: Annotation[]) {
    if (anns.length > 0) {
      saveAnnotations(pathname, anns)
    } else {
      localStorage.removeItem(getStorageKey(pathname))
    }
  }

  const addAnnotation = (comment: string) => {
    const pending = pendingAnnotation()
    if (!pending) return

    const now = Date.now()
    const el = pending._targetElement

    const newAnnotation: Annotation = {
      id: now.toString(),
      x: pending.x,
      y: pending.y,
      comment,
      element: pending.element,
      elementPath: pending.elementPath,
      timestamp: now,
      selectedText: pending.selectedText,
      boundingBox: pending.boundingBox,
      nearbyText: el ? getNearbyText(el) : pending.nearbyText,
      cssClasses: pending.cssClasses,
      isMultiSelect: pending.isMultiSelect,
      isFixed: pending.isFixed,
      fullPath: el ? getFullElementPath(el) : pending.fullPath,
      accessibility: el ? getAccessibilityInfo(el) : pending.accessibility,
      computedStyles: el ? getForensicComputedStyles(el) : pending.computedStyles,
      nearbyElements: el ? getNearbyElements(el) : pending.nearbyElements,
      solidComponents: pending.solidComponents,
      multiSelectElements: pending.multiSelectElements,
    }

    const annotationId = newAnnotation.id

    batch(() => {
      setAnnotations((prev) => [...prev, newAnnotation])
      setPendingExiting(true)
    })

    recentlyAddedIdRef.current = annotationId
    setTimeout(() => {
      recentlyAddedIdRef.current = null
    }, 300)
    setTimeout(() => {
      setAnimatedMarkers((prev) => {
        const next = new Set(prev)
        next.add(annotationId)
        return next
      })
    }, 250)

    props.onAnnotationAdd?.(newAnnotation)

    setTimeout(() => {
      batch(() => {
        setPendingAnnotation(null)
        setPendingExiting(false)
      })
    }, 150)

    window.getSelection()?.removeAllRanges()
  }

  const cancelAnnotation = () => {
    setPendingExiting(true)
    setTimeout(() => {
      batch(() => {
        setPendingAnnotation(null)
        setPendingExiting(false)
      })
    }, 150)
  }

  const deleteAnnotation = (id: string) => {
    const anns = annotations()
    const deletedIndex = anns.findIndex((a) => a.id === id)
    const deletedAnnotation = anns[deletedIndex]

    batch(() => {
      setDeletingMarkerId(id)
      setExitingMarkers((prev) => {
        const next = new Set(prev)
        next.add(id)
        return next
      })
    })

    if (deletedAnnotation) {
      props.onAnnotationDelete?.(deletedAnnotation)
    }

    setTimeout(() => {
      batch(() => {
        setAnnotations((prev) => prev.filter((a) => a.id !== id))
        setExitingMarkers((prev) => {
          const next = new Set(prev)
          next.delete(id)
          return next
        })
        setDeletingMarkerId(null)
      })

      if (deletedIndex < anns.length - 1) {
        setRenumberFrom(deletedIndex)
        setTimeout(() => setRenumberFrom(null), 200)
      }
    }, 150)
  }

  const startEditAnnotation = (annotation: Annotation) => {
    setEditingAnnotation(annotation)
    setHoveredMarkerId(null)
  }

  const updateAnnotation = (newComment: string) => {
    const editing = editingAnnotation()
    if (!editing) return

    const editingId = editing.id
    const updatedAnnotation = { ...editing, comment: newComment }

    batch(() => {
      setAnnotations((prev) =>
        prev.map((a) => (a.id === editingId ? updatedAnnotation : a))
      )
      setEditExiting(true)
    })

    props.onAnnotationUpdate?.(updatedAnnotation)

    setTimeout(() => {
      batch(() => {
        setEditingAnnotation(null)
        setEditExiting(false)
      })
    }, 150)
  }

  const cancelEditAnnotation = () => {
    setEditExiting(true)
    setTimeout(() => {
      batch(() => {
        setEditingAnnotation(null)
        setEditExiting(false)
      })
    }, 150)
  }

  const clearAll = () => {
    const anns = annotations()
    const count = anns.length
    if (count === 0) return

    props.onAnnotationsClear?.(anns)

    setIsClearing(true)

    const totalAnimationTime = count * 30 + 200
    setTimeout(() => {
      batch(() => {
        setAnnotations([])
        setAnimatedMarkers(new Set<string>())
        setIsClearing(false)
      })
      localStorage.removeItem(getStorageKey(pathname))
    }, totalAnimationTime)
  }

  const copyOutput = async () => {
    const output = generateOutput(annotations(), pathname, settings().outputDetail)
    if (!output) return

    if (props.copyToClipboard !== false) {
      try {
        await navigator.clipboard.writeText(output)
      } catch (err) {
        try {
          const textarea = document.createElement("textarea")
          textarea.value = output
          textarea.style.position = "fixed"
          textarea.style.opacity = "0"
          document.body.appendChild(textarea)
          textarea.select()
          document.execCommand("copy")
          document.body.removeChild(textarea)
        } catch {
          console.error("Failed to copy to clipboard:", err)
        }
      }
    }

    props.onCopy?.(output)

    setCopied(true)
    setTimeout(() => setCopied(false), 2000)

    if (settings().autoClearAfterCopy) {
      setTimeout(() => clearAll(), 500)
    }
  }

  return {
    annotations,
    setAnnotations,
    pendingAnnotation,
    setPendingAnnotation,
    editingAnnotation,
    setEditingAnnotation,
    pendingExiting,
    editExiting,
    copied,
    isClearing,
    deletingMarkerId,
    renumberFrom,
    exitingMarkers,
    animatedMarkers,
    setAnimatedMarkers,
    hoveredMarkerId,
    setHoveredMarkerId,
    annotationsCount,
    hasAnnotations,
    normalMarkers,
    fixedMarkers,
    exitingNormalMarkers,
    annotationIndexMap,
    annotationById,
    addAnnotation,
    cancelAnnotation,
    deleteAnnotation,
    startEditAnnotation,
    updateAnnotation,
    cancelEditAnnotation,
    clearAll,
    copyOutput,
    recentlyAddedIdRef,
    loadStored,
    persistAnnotations,
  }
}
