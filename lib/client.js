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
.rs-root{position:relative;display:inline-flex;max-width:280px}
.rs-trigger{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:5px 8px;border:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.28));border-radius:8px;background:var(--dsw-alias-bg-layer-1,rgba(128,128,128,.06));color:var(--dsw-alias-label-primary,inherit);font:inherit;font-size:12px;cursor:pointer;white-space:nowrap}
.rs-trigger:hover{border-color:var(--dsw-alias-state-business-primary,#4c8bf5)}
.rs-trigger:disabled{opacity:.55;cursor:default}
.rs-triggerModel{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rs-triggerEffort{color:var(--dsw-alias-label-tertiary,gray);flex:none}
.rs-triggerChevron{display:inline-flex;flex:none;transition:transform .15s ease}
.rs-triggerChevron[data-open=true]{transform:rotate(180deg)}
.rs-popup{box-sizing:border-box;position:fixed;z-index:80;display:flex;flex-direction:column;width:min(320px,calc(100vw - 16px));border:1px solid var(--dsw-alias-border-l1,rgba(128,128,128,.35));border-radius:12px;background:var(--dsw-alias-bg-elevated,#171a21);color:var(--dsw-alias-label-primary,inherit);box-shadow:0 14px 36px rgba(0,0,0,.34);padding:8px;isolation:isolate}
.rs-popup *{box-sizing:border-box}
.rs-popupHeader{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:2px 2px 6px}
.rs-popupTitle{margin:0;font-size:12px;font-weight:600}
.rs-popupClose{border:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.28));background:transparent;color:var(--dsw-alias-label-primary,inherit);border-radius:6px;font:inherit;font-size:11px;padding:2px 8px;cursor:pointer}
.rs-models{overflow:auto;min-height:0;border-top:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.16));padding-top:6px}
.rs-group{margin:0 0 6px}
.rs-group:last-child{margin-bottom:0}
.rs-groupTitle{padding:3px 6px;color:var(--dsw-alias-label-tertiary,gray);font-size:11px}
.rs-option{display:flex;width:100%;gap:8px;align-items:center;text-align:left;padding:6px 8px;border:none;border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary,inherit);font:inherit;font-size:12px;cursor:pointer}
.rs-option:hover{background:var(--dsw-alias-bg-layer-2,rgba(128,128,128,.08))}
.rs-option[data-selected=true]{color:var(--dsw-alias-state-business-primary,#4c8bf5)}
.rs-optionDesc{display:block;color:var(--dsw-alias-label-tertiary,gray);font-size:11px}
.rs-effort{border-top:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.16));margin-top:6px;padding-top:8px}
.rs-effortHeader{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:6px}
.rs-effortLabel{color:var(--dsw-alias-label-secondary,inherit);font-size:11px}
.rs-effortValue{color:var(--dsw-alias-state-business-primary,#4c8bf5);font-size:11px;font-weight:600}
.rs-rangeWrap{display:flex;align-items:center;gap:8px}
.rs-range{-webkit-appearance:none;appearance:none;flex:1;height:4px;border-radius:999px;outline:none;cursor:pointer}
.rs-range::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:15px;height:15px;border-radius:50%;background:#fff;border:2px solid var(--dsw-alias-state-business-primary,#4c8bf5);box-shadow:0 1px 4px rgba(0,0,0,.25)}
.rs-range::-moz-range-thumb{width:13px;height:13px;border-radius:50%;background:#fff;border:2px solid var(--dsw-alias-state-business-primary,#4c8bf5)}
.rs-ticks{position:relative;height:14px;margin-top:4px}
.rs-tick{position:absolute;white-space:nowrap;color:var(--dsw-alias-label-tertiary,gray);font-size:10px;line-height:1;cursor:default}
.rs-tick[data-active=true]{color:var(--dsw-alias-state-business-primary,#4c8bf5);font-weight:600}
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

    function ModelSeat({ locked, available, directory, load, select, t }) {
      const rootRef = useRef(null)
      const triggerRef = useRef(null)
      const [open, setOpen] = useState(false)
      const [position, setPosition] = useState({ left: 0, top: 0, width: 300, maxHeight: 360, modelsHeight: 160 })
      const [draftIndex, setDraftIndex] = useState(0)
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
      const draftOption = options[draftIndex] ?? options[currentIndex]
      const hostOption = options[currentIndex]
      const percent = options.length > 1 ? (draftIndex / (options.length - 1)) * 100 : 100
      const busy = state.status === 'loading' || state.status === 'selecting'

      useEffect(() => {
        setDraftIndex(currentIndex)
      }, [currentIndex])

      if (!available) return null

      const modelLabel = currentChoice?.model.name ?? t('modelFallback')
      const effortLabel = options.length > 0
        ? (hostOption?.label ?? t('effortDefault'))
        : undefined

      const openPopup = () => {
        const trigger = triggerRef.current
        if (!trigger) {
          setOpen(true)
          return
        }
        const rect = trigger.getBoundingClientRect()
        const viewport = { width: window.innerWidth, height: window.innerHeight }
        const composer = trigger.closest('[data-composer-card]')
        const bounds = composer ? composer.getBoundingClientRect() : rect
        const margin = 8
        const width = Math.min(320, Math.max(240, bounds.width - margin * 2))
        const popup = { width, maxHeight: Math.min(400, viewport.height - margin * 2) }
        let top = rect.bottom + margin
        const spaceBelow = viewport.height - top - margin
        if (spaceBelow < popup.maxHeight) {
          const above = rect.top - margin - popup.maxHeight
          if (above >= margin) {
            top = above
          } else {
            top = margin
            popup.maxHeight = viewport.height - margin * 2
          }
        } else {
          popup.maxHeight = Math.min(popup.maxHeight, spaceBelow)
        }
        let left = Math.min(rect.left, bounds.right - width - margin)
        left = Math.max(bounds.left + margin, left)
        left = Math.max(margin, Math.min(left, viewport.width - width - margin))
        const modelsHeight = Math.max(80, Math.min(200, popup.maxHeight - 150))
        setPosition({ left, top, width, maxHeight: popup.maxHeight, modelsHeight })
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
        if (draftIndex === currentIndex) return
        const option = options[draftIndex]
        if (!option) return
        setLocalError('')
        void select({
          provider: state.current.provider,
          model: state.current.model,
          ...(option.value === undefined ? {} : { reasoningEffort: option.value }),
        }).then(
          (accepted) => { if (!accepted) setLocalError(t('selectFailed')) },
          () => { setLocalError(t('selectFailed')) },
        )
      }

      const chooseEffort = (index) => {
        setDraftIndex(index)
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
              top: `${position.top}px`,
              width: `${position.width}px`,
              maxHeight: `${position.maxHeight}px`,
            },
          },
            h('div', { className: 'rs-popupHeader' },
              h('p', { className: 'rs-popupTitle' }, modelLabel),
              h('button', { type: 'button', className: 'rs-popupClose', onClick: closePopup }, t('close')),
            ),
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
                  h('input', {
                    type: 'range',
                    className: 'rs-range',
                    min: 0,
                    max: Math.max(options.length - 1, 0),
                    step: 1,
                    value: draftIndex,
                    'aria-label': t('effortAria'),
                    disabled: locked,
                    style: { background: track },
                    onChange: (event) => { chooseEffort(Number(event.currentTarget.value)) },
                    onPointerUp: () => { commitDraft() },
                    onKeyUp: () => { commitDraft() },
                    onBlur: () => { commitDraft() },
                  }),
                ),
                h('div', { className: 'rs-ticks' },
                  options.map((option, index) => {
                    const ratio = options.length > 1
                      ? index / (options.length - 1)
                      : 0.5
                    const transform = index === 0
                      ? 'translateX(0)'
                      : index === options.length - 1
                        ? 'translateX(-100%)'
                        : 'translateX(-50%)'
                    return h('span', {
                      key: option.key,
                      className: 'rs-tick',
                      'data-active': index === draftIndex,
                      style: { left: `${ratio * 100}%`, transform },
                    }, option.label)
                  }),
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
