# Forge Global app

This repository holds a Forge app containing a global:ui module set up with the Frame component and resource for your convenience.

See [developer.atlassian.com/platform/forge/](https://developer.atlassian.com/platform/forge) for documentation and tutorials explaining Forge.

## Requirements

See [Set up Forge](https://developer.atlassian.com/platform/forge/set-up-forge/) for instructions to get set up.

## Project Structure

- `src/frontend/index.jsx` - Main UI Kit frontend component
- `src/resolvers/index.js` - Backend resolver functions
- `src/frame/` - UI Kit Frame Resource
  - `src/frame/index.jsx` - Frame entry point
  - `src/frame/vite.config.js` - Vite configuration for the frame

## Development Workflow

### For UI Kit components (src/frontend/):
- Modify your app frontend by editing the `src/frontend/index.jsx` file.
- Use standard Forge UI Kit components and development workflow.

### For custom React frame (src/frame/):
1. Navigate to the frame directory:
   ```bash
   cd src/frame
   ```

2. Install dependencies:
   ```bash
   yarn install
   ```

3. Start the development server:
   ```bash
   yarn dev
   ```
   This starts a Vite dev server on port 3000 with hot module replacement.

4. In a separate terminal, start the Forge tunnel:
   ```bash
   forge tunnel
   ```
   This proxies frame requests to your local dev server during development.

### Building and Deployment

- Build the frame for production:
  ```bash
  cd src/frame
  yarn build
  ```

- Build and deploy your entire app:
  ```bash
  forge deploy
  ```

- Install your app in an Atlassian site:
  ```bash
  forge install
  ```

## Frame Development Notes

- The frame uses Vite for fast development and building
- During development (`forge tunnel`), the frame is served from localhost:3000
- For production (`forge deploy`), the frame is built to `src/frame/build/` and served statically
- The frame has access to `@forge/bridge` for communication with the host application

## Removing the Frame resource

If you decide to use UI Kit components instead of Frame for your main content, follow these steps:

### 1. Delete the Frame Directory
```bash
rm -rf src/frame/
```

### 2. Update the Manifest
Remove the frame resource from `manifest.yml`:

```yaml
# Remove this entire resource block:
# - key: frame
#   path: src/frame/build
#   tunnel:
#     port: 3000
```

After removal, your `resources` section should look like:
```yaml
resources:
  - key: main
    path: src/frontend/index.jsx
  - key: icons
    path: icons
```

### 3. Update Project Structure Documentation
After removing the frame, your project structure will be:
- `src/frontend/index.jsx` - Main UI Kit frontend component
- `src/resolvers/index.js` - Backend resolver functions

### 4. Simplified Development Workflow
With only UI Kit components, your development workflow becomes:
1. Modify your app by editing `src/frontend/index.jsx`
2. Use standard Forge deployment: `forge deploy`
3. No need for separate frame build steps or dev servers

### 5. Clean Up Dependencies (Optional)
If you're no longer using the frame, you can also remove frame-related dependencies from your project if they were added.
