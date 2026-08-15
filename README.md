# dsh-reasoning-slider

DeepSeek Harness WebUI plugin.

Replaces the composer's official model/effort dropdown seat with a compact,
beautified control:

- model name pill with a lightweight model picker
- **reasoning effort as a slider** with tick labels (e.g. low / high / max)

The slider writes through the same per-session `ModelDirectory` as the
official `@deepseek-ai/dsh-client-ui-model-selection` plugin, so the `/model`
popup and the composer stay consistent.

## Install

Add the package as a profile dependency and bundle:

```json
{
  "dependencies": {
    "dsh-reasoning-slider": "file:../path/to/dsh-reasoning-slider"
  },
  "dsh": {
    "profile": {
      "bundles": ["dsh-reasoning-slider"]
    }
  }
}
```

Restart Harness after installing.

## License

MIT
