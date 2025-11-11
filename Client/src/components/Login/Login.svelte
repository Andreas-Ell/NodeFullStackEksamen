<script>
  import { createEventDispatcher } from 'svelte';  
  import toastr from 'toastr';
  const dispatch = createEventDispatcher();

  let userName = '';
  let userPassword = '';

  async function handleLogin() {
    const res = await fetch('http://localhost:8080/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include', 
      body: JSON.stringify({ userName, userPassword })
    });

    const result = await res.json();

    if (result?.success) {
      dispatch('success', {
        role: result.user.role,
        userName: result.user.userName
      });
    } else {
      toastr.error(result?.message || 'Login fejlede');
    }
  }
</script>

<main>
  <h1>Login</h1>
  <form on:submit|preventDefault={handleLogin}>
    <label for="userName">Username</label>
    <input id="userName" name="userName" type="text" bind:value={userName} required><br>

    <label for="userPassword">Password</label>
    <input id="userPassword" name="userPassword" type="password" bind:value={userPassword} required>

    <button type="submit">Log In</button>
  </form>

  <h3>Not existing user?</h3>
  <button type="button" on:click={() => dispatch('signup')}>Sign up here!</button>
</main>





<style>
  main {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 90vh;
    background: var(--bg);
    padding: 1.5rem;
  }

  h1 {
    font-size: 1.8rem;
    color: var(--text);
    margin-bottom: 1rem;
  }

  
  form {
    background: var(--panel);
    padding: 2rem 2.2rem;
    border-radius: 0.9rem;
    border: 1px solid var(--border);
    box-shadow: 0 2px 6px rgba(0,0,0,.25);
    width: 100%;
    max-width: 420px;
  }

  label {
    display: block;
    margin-top: 1rem;
    font-weight: 600;
    color: var(--text);
    text-align: center;
  }

  input {
    width: 100%;
    padding: 0.65rem 0.8rem;
    margin-top: 0.5rem;
    border: 1px solid #2d3443;
    border-radius: 0.5rem;
    font-size: 1rem;
    font-family: inherit;
    background: #0f1420;     
    color: var(--text);       
  }

  input::placeholder {
    color: var(--muted);
  }

  
  form button[type="submit"] {
    width: 100%;
    margin-top: 1.3rem;
    border-color: var(--accent);
    background: var(--accent);
    color: #eaf1ff;
  }
  form button[type="submit"]:hover {
    background: #346fce;
    border-color: #346fce;
  }

  
  h3 {
    margin-top: 2rem;
    color: var(--muted);
    font-size: 1rem;
    text-align: center;
  }

  
  main > button {
    width: 100%;
    max-width: 420px;
    margin-top: 0.6rem;
    padding: 0.7rem 1rem;
    border: 1px solid var(--accent-2);
    background: var(--accent-2);
    color: #e6fbff;
    border-radius: 0.6rem;
    font-weight: 700;
  }
  main > button:hover {
    filter: brightness(1.05);
  }

  @media (max-width: 500px) {
    form { padding: 1.6rem; }
  }
</style>

