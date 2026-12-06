import { Component, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './ui/App';
import './ui/spectrum.css';
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? (
      <main className="recovery">
        <h1>Workspace interrupted</h1>
        <p>Reload Pixora to reopen your local workspace.</p>
        <button onClick={() => location.reload()}>Reload workspace</button>
      </main>
    ) : (
      this.props.children
    );
  }
}
createRoot(document.getElementById('root')!).render(
  <Boundary>
    <App />
  </Boundary>,
);
