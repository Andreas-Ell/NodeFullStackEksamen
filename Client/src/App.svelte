<script>
  import { onMount } from 'svelte';
  import Login from './components/Login/Login.svelte';
  import Home from './components/Home/Home.svelte';
  import Admin from './components/Admin/Admin.svelte';
  import SignUp from './components/Login/SignUp.svelte';
  import toastr from 'toastr';
  import 'toastr/build/toastr.min.css';

  toastr.options.closeButton = true;
  toastr.options.progressBar = true;
  toastr.options.positionClass = 'toast-bottom-right';
  toastr.options.timeOut = 3000; 
  toastr.options.showDuration = 300;
  toastr.options.hideDuration = 300;

  let view = 'login';
  let role = null;
  let userName = null;

  function go(to) {
    if (to === 'admin' && role !== 'admin') {
      toastr.error('Ingen adgang');
      view = 'home';
      return;
    }
    view = to;
  }

  async function logout() {
    await fetch('http://localhost:8080/api/logout', {
      method: 'POST',
      credentials: 'include'
    });
    role = null;
    userName = null;
    view = 'login';
  }

  onMount(async () => {
    try {
      const res = await fetch('http://localhost:8080/api/me', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        if (data?.authenticated) {
          role = data.user.role;
          userName = data.user.userName;
          view = 'home';
        }
      }
    } catch {}
  });
</script>




{#if view === 'login'}
  <Login
    on:success={(e) => { role = e.detail.role; userName = e.detail.userName; view = 'home'; }}
    on:signup={() => (view = 'signup')}
  />
{:else if view === 'signup'}
  <SignUp on:success={() => (view = 'login')} on:cancel={() => (view = 'login')} />
{:else if view === 'home'}
  <header class="topbar">
    <p>Velkommen, {userName} 👋</p>
    <div class="spacer" />
    <button on:click={() => go('admin')} disabled={role !== 'admin'}>Admin</button>
    <button on:click={logout}>Log ud</button>
  </header>
  <Home />
{:else if view === 'admin'}
  <header class="topbar">
    <p>Admin</p>
    <div class="spacer" />
    <button on:click={() => (view = 'home')}>Tilbage</button>
    <button on:click={logout}>Log ud</button>
  </header>
  <Admin on:back={() => (view = 'home')} />
{/if}



<footer>
  <p>© 2025 SwissVents — Lavet af [Andreas Ellegaard]</p>
</footer>




<style>
  :global(:root) {
    --bg: #0f1115;
    --panel: #151922;
    --panel-alt: #171b25;
    --border: #242a36;
    --text: #e6e8ee;
    --muted: #a5adbb;
    --accent: #3b82f6;  
    --accent-2: #0ea5e9; 
    --danger: #ef4444;
  }

  :global(html, body) {
    margin: 0;
    padding: 0;
    font-family: system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif;
    background: var(--bg);
    color: var(--text);
  }

  
  .topbar {
    position: sticky;
    top: 0;
    z-index: 10;
    display: flex;
    align-items: center;
    gap: .5rem;
    padding: .8rem 1rem;
    background: var(--panel);
    border-bottom: 1px solid var(--border);
  }
  .topbar p { margin: 0; font-weight: 600; color: var(--text); }
  .spacer { flex: 1; }

  
  :global(button) {
    appearance: none;
    border: 1px solid var(--border);
    background: var(--panel-alt);
    color: var(--text);
    padding: .5rem 1rem;
    border-radius: .6rem;
    cursor: pointer;
    font-weight: 600;
    transition: background .15s ease, border-color .15s ease, transform .02s ease;
  }
  :global(button:hover) { background: #1c2230; border-color: #30384a; }
  :global(button:active) { transform: translateY(1px); }
  :global(button:disabled) { opacity: .5; cursor: not-allowed; }

  footer {
    text-align: center;
    color: #bbb;
    font-size: 0.9rem;
    padding: 1rem 0;
    border-top: 1px solid #333;
    margin-top: 2rem;
    background-color: #1a1a1a;
  }
</style>

