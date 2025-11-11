<script>
  import { onMount, onDestroy, createEventDispatcher } from 'svelte';
  import { io as ioClient } from 'socket.io-client';
  import toastr from 'toastr';

  const dispatch = createEventDispatcher();

  let myEvents = [];
  let socket;
  let leavingId = null; 

  async function loadMyEvents() {
    try {
      const res = await fetch('http://localhost:8080/api/my-events', {
        credentials: 'include'
      });
      const data = await res.json();

      if (res.ok && data?.success) {
        myEvents = data.events ?? [];
      } else {
        toastr.error(data?.message || 'Kunne ikke hente dine events');
      }
    } catch {
      toastr.error('Serverfejl ved hentning af dine events');
    }
  }

  async function leave(eventID) {
    if (leavingId) return;
    leavingId = eventID;
    try {
      const res = await fetch(`http://localhost:8080/api/events/${eventID}/join`, {
        method: 'DELETE',
        credentials: 'include'
      });
      const data = await res.json();

      if (!res.ok || !data?.success) {
        toastr.error(data?.message || 'Afmelding fejlede');
        return;
      }

      myEvents = myEvents.filter(e => e.eventID !== eventID);
      dispatch('unjoined', { eventID });
      toastr.success('Du er afmeldt eventet');
    } catch {
      toastr.error('Netværksfejl ved afmelding');
    } finally {
      leavingId = null;
    }
  }

  onMount(async () => {
    await loadMyEvents();
    socket = ioClient('http://localhost:8080', { withCredentials: true });
    socket.on('event:update', loadMyEvents);
  });

  onDestroy(() => {
    if (socket) socket.disconnect();
  });
</script>

<section>
  <h2>Mine events</h2>

  {#if myEvents.length === 0}
    <p>Du er ikke tilmeldt nogen events endnu.</p>
  {:else}
    <ul>
      {#each myEvents as e}
        <li>
          <strong>{e.title}</strong><br>
          <em>{e.location}</em><br>
          <small>{e.description}</small><br>
          <button on:click={() => leave(e.eventID)} disabled={leavingId === e.eventID}>
            {leavingId === e.eventID ? 'Afmelder…' : 'Afmeld'}
          </button>
        </li>
      {/each}
    </ul>
  {/if}
</section>





<style>
  section {
    max-width: 1100px;
    margin: 2rem auto 0 auto;
    background: transparent;
    padding: 0 1rem;
  }

  h2 {
    text-align: center;
    margin-bottom: 1rem;
    color: var(--text);
  }

  p { text-align: center; color: var(--muted); }

  ul {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: 1rem;
  }

  li {
    background: var(--panel);
    border: 1px solid var(--border);
    border-radius: .9rem;
    padding: 1rem 1.2rem;
    box-shadow: 0 2px 6px rgba(0,0,0,.25);
    transition: transform .06s ease, background .15s ease, border-color .15s ease;
  }
  li:hover { transform: translateY(-1px); background: var(--panel-alt); border-color: #30384a; }

  strong { display:block; font-size:1.05rem; color: var(--text); margin-bottom:.3rem; }
  em { color: var(--muted); font-style: normal; }
  small { display:block; color: var(--muted); margin-top:.3rem; }

 
  button {
    border-color: #6b1f24;
    background: #2a1416;
    color: #ffb4b7;
    margin-top: .6rem;
  }
  button:hover { background: #35181b; border-color:#8b2630; }
  button:disabled { opacity:.6; }
</style>
