// dsh-reasoning-slider browser half.
//
// Shadows the official `conversation.input.model` composer seat with an
// official-style trigger button: model name + current effort + chevron.
// Clicking the trigger opens a floating popup that is clamped to the viewport.
// The popup contains the model picker and the reasoning-effort slider.
window.__ModuleLoader__.load({
  id: 'dsh-reasoning-slider',
  factory: (require) => {
    const module = { exports: {} }
    const exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })

    const React = require('react')
    const { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } = React
    const h = React.createElement

    const NS = 'dsh-reasoning-slider'

    const zh = {
      modelFallback: '选择模型',
      modelAria: '选择模型，当前',
      effort: '推理能力',
      effortDefault: '默认',
      effortAria: '推理能力滑块',
      close: '收起',
      selectFailed: '设置失败',
    }

    const en = {
      modelFallback: 'Select model',
      modelAria: 'Select model, current',
      effort: 'Reasoning',
      effortDefault: 'Default',
      effortAria: 'Reasoning effort slider',
      close: 'Collapse',
      selectFailed: 'Apply failed',
    }

    const CSS_TEXT = `
.rs-root{position:relative;display:inline-flex;max-width:220px;min-width:0}
.rs-trigger{display:flex;align-items:center;gap:4px;min-width:0;max-width:220px;height:28px;padding:0 4px 0 8px;border:none;border-radius:24px;outline:none;background:transparent;color:var(--dsw-alias-label-secondary,inherit);font-size:13px;line-height:20px;font-weight:500;cursor:pointer;white-space:nowrap}
.rs-trigger:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.08))}
.rs-trigger:focus-visible{box-shadow:0 0 0 2px var(--dsw-alias-border-l3,#4c8bf5)}
.rs-trigger:disabled{color:var(--dsw-alias-label-dimmed,gray);cursor:default}
.rs-triggerModel{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rs-triggerEffort{flex:0 0 auto;color:var(--dsw-alias-label-caption,gray)}
.rs-triggerChevron{display:inline-flex;flex:0 0 auto;color:var(--dsw-alias-label-caption,gray);transition:transform .12s ease}
.rs-triggerChevron[data-open=true]{transform:rotate(180deg)}
.rs-popup{box-sizing:border-box;position:fixed;z-index:80;display:flex;flex-direction:column;width:min(240px,calc(100vw - 32px));max-height:min(360px,calc(100vh - 96px));overflow:hidden;padding:4px;border:1px solid var(--dsw-alias-border-inverted);border-radius:12px;background:var(--dsw-specific-menu,var(--dsw-alias-bg-elevated,var(--dsw-alias-bg-layer-2,#fff)));box-shadow:var(--dsw-shadow-lv3);color:var(--dsw-alias-label-primary);--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2)}
.rs-popup *{box-sizing:border-box}
.rs-models{min-height:0;overflow:auto;overscroll-behavior:contain}
.rs-group{margin:0}
.rs-group + .rs-group{margin-top:4px}
.rs-groupTitle{padding:5px 8px 3px;background:transparent;color:var(--dsw-alias-label-tertiary,gray);font-size:12px;line-height:18px;font-weight:500}
.rs-option{display:flex;align-items:center;gap:8px;width:100%;min-height:38px;padding:6px 8px;border:none;border-radius:10px;background:transparent;color:var(--dsw-alias-label-primary,inherit);text-align:left;font-size:14px;line-height:20px;cursor:pointer}
.rs-option:hover:not(:disabled),.rs-option:focus-visible{background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.08))}
.rs-option[data-selected=true]{color:var(--dsw-alias-state-business-primary,#4c8bf5);background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4c8bf5) 10%,transparent)}
.rs-optionDesc{display:block;color:var(--dsw-alias-label-tertiary,gray);font-size:12px;line-height:18px;text-overflow:ellipsis;white-space:nowrap;overflow:hidden}
.rs-effort{padding:10px 8px 8px;border-top:1px solid var(--dsw-alias-border-l2);margin-top:4px}
.rs-effortHeader{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:8px}
.rs-effortLabel{color:var(--dsw-alias-label-secondary,inherit);font-size:12px;line-height:18px}
.rs-effortValue{color:var(--dsw-alias-state-business-primary,#4c8bf5);font-size:12px;line-height:18px;font-weight:600}
.rs-rangeWrap{position:relative;display:flex;align-items:center;gap:8px}.rs-track{position:absolute;left:0;right:0;top:50%;height:5px;transform:translateY(-50%);border-radius:999px;pointer-events:none;z-index:0}
.rs-range{-webkit-appearance:none;appearance:none;flex:0 0 auto;width:calc(100% + 16px);height:5px;margin:0 -8px;border-radius:999px;outline:none;cursor:pointer;background:transparent}
.rs-range::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:16px;height:16px;border-radius:50%;background:var(--dsw-alias-bg-elevated,#fff);border:2px solid var(--dsw-alias-state-business-primary,#4c8bf5);box-shadow:0 1px 5px rgba(0,0,0,.28)}
.rs-range::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:var(--dsw-alias-bg-elevated,#fff);border:2px solid var(--dsw-alias-state-business-primary,#4c8bf5)}
@-moz-document url-prefix(){.rs-range{width:calc(100% + 14px);margin:0 -7px}}
.rs-nodes{position:absolute;left:0;right:0;top:50%;height:0;margin:0;pointer-events:none;z-index:1}
.rs-node{position:absolute;top:50%;width:8px;height:8px;border-radius:50%;background:var(--dsw-alias-bg-elevated,#fff);border:2px solid var(--dsw-alias-border-l2,rgba(128,128,128,.55));transform:translate(-50%,-50%);box-shadow:0 1px 3px rgba(0,0,0,.25);transition:width .12s ease,height .12s ease,background .12s ease,border-color .12s ease,box-shadow .12s ease}
.rs-node[data-active=true]{width:11px;height:11px;background:var(--dsw-alias-state-business-primary,#4c8bf5);border-color:var(--dsw-alias-state-business-primary,#4c8bf5);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-business-primary,#4c8bf5) 25%,transparent)}
.rs-error{margin:6px 0 0;color:var(--dsw-alias-state-error-primary,#d64545);font-size:11px}
.rs-busy .rs-trigger{cursor:wait}
`

    let stylesInstalled = false
    function installStyles() {
      if (stylesInstalled || typeof document === 'undefined') return
      stylesInstalled = true
      const tag = document.createElement('style')
      tag.dataset.plugin = 'dsh-reasoning-slider'
      tag.textContent = CSS_TEXT
      document.head.appendChild(tag)
    }

    function optionsOf(reasoning, t) {
      if (!reasoning) return []
      const efforts = Array.isArray(reasoning.efforts) ? reasoning.efforts : []
      const options = []
      if (reasoning.defaultEffort === undefined) {
        options.push({ key: '__default', value: undefined, label: t('effortDefault') })
      }
      for (const effort of efforts) {
        options.push({ key: `effort:${effort.id}`, value: effort.id, label: effort.name })
      }
      return options
    }

    function indexForValue(options, value) {
      const found = options.findIndex((option) => option.value === value)
      return found >= 0 ? found : 0
    }

    const DRAFT_MAX = 1000

    function draftForIndex(options, index) {
      if (options.length <= 1) return DRAFT_MAX
      return (index / (options.length - 1)) * DRAFT_MAX
    }

    function nearestIndex(options, draft) {
      if (options.length <= 1) return 0
      const ratio = Math.max(0, Math.min(1, draft / DRAFT_MAX))
      return Math.round(ratio * (options.length - 1))
    }

    function ModelSeat({ locked, available, directory, load, select, t }) {
      const rootRef = useRef(null)
      const triggerRef = useRef(null)
      const [open, setOpen] = useState(false)
      const [position, setPosition] = useState({ left: 0, top: null, bottom: null, width: 300, maxHeight: 360, modelsHeight: 160 })
      const [draft, setDraft] = useState(DRAFT_MAX)
      const [localError, setLocalError] = useState('')
      const id = useId()

      const state = useSyncExternalStore(
        (listener) => directory.subscribe(listener),
        () => directory.getSnapshot(),
      )

      useEffect(() => {
        if (available) load()
      }, [available, load])

      useEffect(() => {
        if (!open) return
        const onPointerDown = (event) => {
          if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false)
        }
        document.addEventListener('mousedown', onPointerDown)
        return () => { document.removeEventListener('mousedown', onPointerDown) }
      }, [open])

      const choices = useMemo(() => state.groups.flatMap((group) =>
        group.models.map((model) => ({
          group,
          model,
          selection: {
            provider: group.id,
            model: model.id,
            ...(model.reasoning?.defaultEffort === undefined
              ? {}
              : { reasoningEffort: model.reasoning.defaultEffort }),
          },
        }))), [state.groups])

      const currentChoice = state.current === null
        ? undefined
        : choices.find((choice) => choice.selection.provider === state.current.provider
          && choice.selection.model === state.current.model)
      const reasoning = currentChoice?.model.reasoning
      const options = useMemo(() => optionsOf(reasoning, t), [reasoning, t])
      const effectiveEffort = state.current?.reasoningEffort ?? reasoning?.defaultEffort
      const currentIndex = indexForValue(options, effectiveEffort)
      const snapIndex = nearestIndex(options, draft)
      const draftOption = options[snapIndex] ?? options[currentIndex]
      const hostOption = options[currentIndex]
      const percent = (Math.max(0, Math.min(DRAFT_MAX, draft)) / DRAFT_MAX) * 100
      const busy = state.status === 'loading' || state.status === 'selecting'

      useEffect(() => {
        setDraft(draftForIndex(options, currentIndex))
      }, [currentIndex, options.length])

      if (!available) return null

      const modelLabel = currentChoice?.model.name ?? t('modelFallback')
      const effortLabel = options.length > 0
        ? (hostOption?.label ?? t('effortDefault'))
        : undefined

      const openPopup = () => {
        const trigger = triggerRef.current
        setDraft(draftForIndex(options, currentIndex))
        if (!trigger) {
          setOpen(true)
          return
        }
        const rect = trigger.getBoundingClientRect()
        const viewport = { width: window.innerWidth, height: window.innerHeight }
        const composer = trigger.closest('[data-composer-card]')
        const bounds = composer ? composer.getBoundingClientRect() : rect
        const margin = 8
        const gap = 8
        const width = Math.min(240, Math.max(200, bounds.width - margin * 2))
        const spaceBelow = viewport.height - rect.bottom - gap - margin
        const spaceAbove = rect.top - gap - margin
        const maxHeight = Math.min(360, viewport.height - 96)
        const openAbove = spaceBelow < 220 && spaceAbove >= spaceBelow
        const popupMaxHeight = openAbove
          ? Math.min(maxHeight, spaceAbove)
          : Math.min(maxHeight, spaceBelow)

        let left = rect.left + rect.width / 2 - width / 2
        left = Math.max(bounds.left + margin, Math.min(left, bounds.right - width - margin))
        left = Math.max(margin, Math.min(left, viewport.width - width - margin))

        const modelsHeight = Math.max(80, Math.min(180, popupMaxHeight - 110))
        setPosition({
          left,
          top: openAbove ? null : rect.bottom + gap,
          bottom: openAbove ? viewport.height - rect.top + gap : null,
          width,
          maxHeight: popupMaxHeight,
          modelsHeight,
        })
        setOpen(true)
      }

      const closePopup = () => {
        setOpen(false)
      }

      const chooseModel = (group, model) => {
        closePopup()
        setLocalError('')
        void select({ provider: group.id, model: model.id }).then(
          (accepted) => { if (!accepted) setLocalError(t('selectFailed')) },
          () => { setLocalError(t('selectFailed')) },
        )
      }

      const commitDraft = () => {
        if (state.current === null) return
        const targetIndex = nearestIndex(options, draft)
        const canonical = draftForIndex(options, currentIndex)
        if (targetIndex === currentIndex) {
          // Released inside the current effort segment: restore the exact
          // canonical position instead of staying where the thumb stopped.
          setDraft(canonical)
          return
        }
        const option = options[targetIndex]
        if (!option) return
        setLocalError('')
        void select({
          provider: state.current.provider,
          model: state.current.model,
          ...(option.value === undefined ? {} : { reasoningEffort: option.value }),
        }).then(
          (accepted) => {
            if (!accepted) {
              setLocalError(t('selectFailed'))
              setDraft(canonical)
            }
          },
          () => {
            setLocalError(t('selectFailed'))
            setDraft(canonical)
          },
        )
      }

      const chooseEffort = (value) => {
        setDraft(Math.max(0, Math.min(DRAFT_MAX, value)))
      }

      const track = `linear-gradient(to right, var(--dsw-alias-state-business-primary,#4c8bf5) 0%, var(--dsw-alias-state-business-primary,#4c8bf5) ${percent}%, var(--dsw-alias-border-l2,rgba(128,128,128,.28)) ${percent}%, var(--dsw-alias-border-l2,rgba(128,128,128,.28)) 100%)`

      return h('div', {
        ref: rootRef,
        className: busy ? 'rs-root rs-busy' : 'rs-root',
        'data-reasoning-slider': 'true',
      },
        h('button', {
          ref: triggerRef,
          type: 'button',
          className: 'rs-trigger',
          title: effortLabel ? `${modelLabel} · ${effortLabel}` : modelLabel,
          'aria-label': effortLabel
            ? `${t('modelAria')} ${modelLabel}，${effortLabel}`
            : `${t('modelAria')} ${modelLabel}`,
          'aria-haspopup': 'dialog',
          'aria-expanded': open,
          disabled: locked,
          onClick: () => { open ? closePopup() : openPopup() },
        },
          h('span', { className: 'rs-triggerModel' }, modelLabel),
          effortLabel
            ? h('span', { className: 'rs-triggerEffort' }, effortLabel)
            : null,
          h('span', {
            className: 'rs-triggerChevron',
            'data-open': open,
            'aria-hidden': 'true',
          }, '▾'),
        ),
        open
          ? h('div', {
            role: 'dialog',
            'aria-label': t('effortAria'),
            className: 'rs-popup',
            id: `${id}-popup`,
            style: {
              left: `${position.left}px`,
              width: `${position.width}px`,
              maxHeight: `${position.maxHeight}px`,
              ...(position.top === null
                ? { bottom: `${position.bottom}px` }
                : { top: `${position.top}px` }),
            },
          },
            h('div', { className: 'rs-models', style: { maxHeight: `${position.modelsHeight}px` } },
              state.groups.map((group) => h('section', { className: 'rs-group', key: group.id },
                h('div', { className: 'rs-groupTitle' }, group.name),
                group.models.map((model) => {
                  const selected = state.current?.provider === group.id && state.current.model === model.id
                  return h('button', {
                    type: 'button',
                    role: 'option',
                    'aria-selected': selected,
                    'data-selected': selected,
                    className: 'rs-option',
                    key: model.id,
                    onClick: () => { chooseModel(group, model) },
                  },
                    h('span', null,
                      h('span', null, model.name),
                      model.description
                        ? h('span', { className: 'rs-optionDesc' }, model.description)
                        : null,
                    ),
                  )
                }),
              )),
            ),
            options.length > 0
              ? h('div', { className: 'rs-effort' },
                h('div', { className: 'rs-effortHeader' },
                  h('span', { className: 'rs-effortLabel' }, t('effort')),
                  h('span', { className: 'rs-effortValue' }, draftOption?.label ?? t('effortDefault')),
                ),
                h('div', { className: 'rs-rangeWrap' },
                  h('div', { className: 'rs-track', 'aria-hidden': 'true', style: { background: track } }),
                  h('input', {
                    type: 'range',
                    className: 'rs-range',
                    min: 0,
                    max: DRAFT_MAX,
                    step: 'any',
                    value: Math.max(0, Math.min(DRAFT_MAX, draft)),
                    'aria-label': t('effortAria'),
                    disabled: locked,
                    style: { background: 'transparent' },
                    onChange: (event) => { chooseEffort(Number(event.currentTarget.value)) },
                    onPointerUp: () => { commitDraft() },
                    onKeyUp: () => { commitDraft() },
                    onBlur: () => { commitDraft() },
                  }),
                  h('div', { className: 'rs-nodes', 'aria-hidden': 'true' },
                    options.map((option, index) => {
                      const ratio = options.length > 1
                        ? index / (options.length - 1)
                        : 0.5
                      return h('span', {
                        key: option.key,
                        className: 'rs-node',
                        'data-active': index === snapIndex,
                        style: { left: `calc(${ratio * 100}%)` },
                      })
                    }),
                  ),
                ),
              )
              : null,
            state.error || localError
              ? h('p', { className: 'rs-error', role: 'alert' }, state.error || localError)
              : null,
          )
          : null,
      )
    }

    const inject = ['slots', 'locale', 'modelDirectories', 'sessions']

    function apply(ctx) {
      installStyles()
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-reasoning-slider: dictionaries')
      const t = ctx.locale.bind(NS)

      ctx.slots.inject('conversation.input.model', () => ctx.slots.register({
        name: 'conversation.input.model',
        priority: -1,
        locale: NS,
        inject: (sessionId) => {
          const directory = ctx.modelDirectories.directoryFor(sessionId)
          const available = ctx.sessions.subagentAddress(sessionId) === undefined
          return {
            available,
            directory: directory.store,
            load: () => {
              if (available) directory.load().catch(() => { /* surfaced on the store */ })
            },
            select: (selection) => available
              ? directory.select(selection).then(() => true, () => false)
              : Promise.resolve(false),
          }
        },
      }, ModelSeat))
    }

    exports.apply = apply
    exports.inject = inject

    return module.exports
  },
})
