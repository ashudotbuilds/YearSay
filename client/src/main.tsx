import { ClerkProvider, Show, SignInButton, UserButton, useAuth } from '@clerk/react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

function ClerkApp() {
  const { getToken, isSignedIn } = useAuth();

  const authControls = (
    <>
      <Show when="signed-out">
        <SignInButton mode="modal">
          <button
            type="button"
            className="sketch-radius-0 sketch-shadow-sm font-hand border border-[var(--rule-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-primary)] transition-transform hover:-translate-x-[1px] hover:-translate-y-[1px] hover:bg-[var(--bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 active:translate-x-[1px] active:translate-y-[1px]"
          >
            Sign in
          </button>
        </SignInButton>
      </Show>
      <Show when="signed-in">
        <div className="flex items-center">
          <UserButton
            appearance={{
              elements: {
                avatarBox:
                  'h-7 w-7 border border-[var(--rule-strong)] sketch-shadow-sm',
              },
            }}
          />
        </div>
      </Show>
    </>
  );

  return <App getToken={getToken} isSignedIn={isSignedIn} authControls={authControls} />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {publishableKey ? (
      <ClerkProvider publishableKey={publishableKey} afterSignOutUrl="/">
        <ClerkApp />
      </ClerkProvider>
    ) : (
      <App />
    )}
  </StrictMode>
);
