// dsh-reasoning-slider browser half.
//
// Shadows the official `conversation.input.model` composer seat with a more
// compact control:
//   - model name pill (click to pick a model)
//   - reasoning effort rendered as a beautified slider with tick labels
//
// Business data and writes go through the same per-session ModelDirectory as
// the official model-selection plugin, so both surfaces stay consistent.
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
      loading: '模型目录加载中…',
      selectFailed: '设置失败',
    }

    const en = {
      modelFallback: 'Select model',
      modelAria: 'Select model, current',
      effort: 'Reasoning',
      effortDefault: 'Default',
      effortAria: 'Reasoning effort slider',
      loading: 'Loading model catalog…',
      selectFailed: 'Apply failed',
    }

    const CSS_TEXT = `
.rslider-root{position:relative;display:inline-flex;flex-direction:column;gap:6px;min-width:220px;max-width:280px;padding:7px 10px;border:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.28));border-radius:12px;background:var(--dsw-alias-bg-layer-2,transparent);color:var(--dsw-alias-label-primary,inherit)}
.rslider-modelRow{display:flex;align-items:center;gap:6px}
.rslider-model{flex:1;min-width:0;display:inline-flex;align-items:center;gap:6px;padding:4px 8px;border:none;border-radius:8px;background:var(--dsw-alias-bg-layer-1,rgba(128,128,128,.08));color:var(--dsw-alias-label-primary,inherit);font:inherit;font-size:12px;cursor:pointer}
.rslider-model:hover{border-color:var(--dsw-alias-state-business-primary,#4c8bf5)}
.rslider-modelName{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rslider-chevron{transition:transform .15s ease;flex:none}
.rslider-chevronOpen{transform:rotate(180deg)}
.rslider-menu{position:absolute;z-index:60;top:calc(100% + 4px);left:0;right:0;max-height:260px;overflow:auto;padding:6px;border:1px solid var(--dsw-alias-border-l1,rgba(128,128,128,.35));border-radius:12px;background:var(--dsw-alias-bg-layer-3,var(--dsw-alias-bg-elevated,#1c1f26));box-shadow:0 12px 32px rgba(0,0,0,.28)}
.rslider-group{margin:0 0 6px}
.rslider-group:last-child{margin-bottom:0}
.rslider-groupTitle{padding:4px 8px;color:var(--dsw-alias-label-tertiary,gray);font-size:11px}
.rslider-option{display:flex;width:100%;gap:8px;align-items:center;text-align:left;padding:6px 8px;border:none;border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary,inherit);font:inherit;font-size:12px;cursor:pointer}
.rslider-option:hover{background:var(--dsw-alias-bg-layer-2,rgba(128,128,128,.08))}
.rslider-option[data-selected=true]{color:var(--dsw-alias-state-business-primary,#4c8bf5)}
.rslider-optionDesc{color:var(--dsw-alias-label-tertiary,gray);font-size:11px}
.rslider-effortRow{display:flex;align-items:center;gap:8px}
.rslider-effortLabel{flex:none;min-width:52px;color:var(--dsw-alias-label-secondary,inherit);font-size:11px}
.rslider-range{-webkit-appearance:none;appearance:none;flex:1;height:4px;border-radius:999px;outline:none;cursor:pointer}
.rslider-range::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:15px;height:15px;border-radius:50%;background:#fff;border:2px solid var(--dsw-alias-state-business-primary,#4c8bf5);box-shadow:0 1px 4px rgba(0,0,0,.25)}
.rslider-range::-moz-range-thumb{width:13px;height:13px;border-radius:50%;background:#fff;border:2px solid var(--dsw-alias-state-business-primary,#4c8bf5)}
.rslider-ticks{display:flex;justify-content:space-between;padding:0 2px}
.rslider-tick{color:var(--dsw-alias-label-tertiary,gray);font-size:10px;line-height:1;cursor:default}
.rslider-tick[data-active=true]{color:var(--dsw-alias-state-business-primary,#4c8bf5);font-weight:600}
.rslider-error{margin:0;color:var(--dsw-alias-state-error-primary,#d64545);font-size:11px}
.rslider-busy{opacity:.6;pointer-events:none}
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

    function sliderOptionsOf(reasoning, t) {
      if (!reasoning) return []
      const efforts = Array.isArray(reasoning.efforts) ? reasoning.efforts : []
      const options = []
      if (reasoning.defaultEffort === undefined) {
        options.push({ id: '__default', value: undefined, name: t('effortDefault'), description: null })
      }
      for (const effort of efforts) {
        options.push({
          id: `effort:${effort.id}`,
          value: effort.id,
          name: effort.name,
          description: effort.description ?? null,
        })
      }
      return options
    }

    function ModelSeat({ locked, available, directory, load, select, t }) {
      const rootRef = useRef(null)
      const [open, setOpen] = useState(false)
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
      const options = useMemo(() => sliderOptionsOf(reasoning, t), [reasoning, t])
      const effectiveEffort = state.current?.reasoningEffort ?? reasoning?.defaultEffort
      const currentIndex = options.findIndex((option) => option.value === effectiveEffort)
      const value = currentIndex >= 0 ? currentIndex : 0
      const percent = options.length > 1 ? (value / (options.length - 1)) * 100 : 100

      if (!available) return null

      const modelLabel = currentChoice?.model.name ?? t('modelFallback')
      const busy = state.status === 'loading' || state.status === 'selecting'

      const chooseModel = (group, model) => {
        setOpen(false)
        setLocalError('')
        void select({ provider: group.id, model: model.id }).then(
          (accepted) => { if (!accepted) setLocalError(t('selectFailed')) },
          () => { setLocalError(t('selectFailed')) },
        )
      }

      const chooseEffort = (index) => {
        if (state.current === null) return
        const option = options[index]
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

      const track = `linear-gradient(to right, var(--dsw-alias-state-business-primary,#4c8bf5) 0%, var(--dsw-alias-state-business-primary,#4c8bf5) ${percent}%, var(--dsw-alias-border-l2,rgba(128,128,128,.28)) ${percent}%, var(--dsw-alias-border-l2,rgba(128,128,128,.28)) 100%)`

      return h('div', {
        ref: rootRef,
        className: busy ? 'rslider-root rslider-busy' : 'rslider-root',
        'data-reasoning-slider': 'true',
      },
        h('div', { className: 'rslider-modelRow' },
          h('button', {
            type: 'button',
            className: 'rslider-model',
            title: modelLabel,
            'aria-label': `${t('modelAria')} ${modelLabel}`,
            'aria-haspopup': 'listbox',
            'aria-expanded': open,
            disabled: locked,
            onClick: () => { setOpen((previous) => !previous) },
          },
            h('span', { className: 'rslider-modelName' }, modelLabel),
            h('span', {
              className: open ? 'rslider-chevron rslider-chevronOpen' : 'rslider-chevron',
              'aria-hidden': 'true',
            }, '▾'),
          ),
        ),
        open
          ? h('div', { className: 'rslider-menu', role: 'listbox', id: `${id}-models` },
            state.groups.map((group) => h('section', { className: 'rslider-group', key: group.id },
              h('div', { className: 'rslider-groupTitle' }, group.name),
              group.models.map((model) => {
                const selected = state.current?.provider === group.id && state.current.model === model.id
                return h('button', {
                  type: 'button',
                  role: 'option',
                  'aria-selected': selected,
                  'data-selected': selected,
                  className: 'rslider-option',
                  key: model.id,
                  onClick: () => { chooseModel(group, model) },
                },
                  h('span', null,
                    h('span', null, model.name),
                    model.description
                      ? h('span', { className: 'rslider-optionDesc' }, ` — ${model.description}`)
                      : null,
                  ),
                )
              }),
            )),
          )
          : null,
        options.length > 0
          ? h('div', { className: 'rslider-effortRow' },
            h('span', { className: 'rslider-effortLabel' }, t('effort')),
            h('input', {
              type: 'range',
              className: 'rslider-range',
              min: 0,
              max: Math.max(options.length - 1, 0),
              step: 1,
              value,
              'aria-label': t('effortAria'),
              disabled: locked,
              style: { background: track },
              onChange: (event) => { chooseEffort(Number(event.currentTarget.value)) },
            }),
          )
          : null,
        options.length > 0
          ? h('div', { className: 'rslider-ticks' },
            options.map((option, index) => h('span', {
              key: option.id,
              className: 'rslider-tick',
              'data-active': index === value,
            }, option.name)),
          )
          : null,
        state.error || localError
          ? h('p', { className: 'rslider-error', role: 'alert' }, state.error || localError)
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
