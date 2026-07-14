# How can this be used?

## Manual

1. Select a model configuration in the Threekit player (e.g. a color) using
   its built-in configurator UI.
2. Type a name into the filename field (e.g. `1510-red`).
3. Click **Create Thumbnail** to render a snapshot.
4. Click **Download** to save it as `<name>.jpg`.

## Automated

You can ask your AI assistant to open the app running on localhost and drive
it with the `playwright` or `chrome-devtools` MCP, for example:

```
Open the app, and for each color in the configurator:
1. Select the color.
2. Set the filename input to 1510-{color}.
3. Click "Create Thumbnail".
4. Click "Download".
Repeat for every color.
```
