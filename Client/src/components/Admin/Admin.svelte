<script>
  import { onMount } from 'svelte';
  import { createEventDispatcher } from 'svelte';
  import toastr from 'toastr';
  const dispatch = createEventDispatcher();

  let events = [];
  let error = '';


  let title = '';
  let location = '';
  let description = '';
  let capacity = 1;

  async function fetchEvents() {
  try {
    const res = await fetch('http://localhost:8080/api/events', { 
      credentials: 'include' 
    });

    const data = await res.json();

    if (data?.success) {
      events = data.events || [];
    } else {
      toastr.error(data?.message || 'Kunne ikke hente events');
    }

  } catch {
    toastr.error('Serverfejl ved hentning');
  }
}


  onMount(fetchEvents);

  async function createEvent() {
    error = '';
    try {
      const res = await fetch('http://localhost:8080/api/events', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, location, description, capacity: Number(capacity) })
      });
      const data = await res.json();

      if (!res.ok || !data?.success) {
        error = data?.message || 'Kunne ikke oprette event';
        toastr.error(error);
        return;
      }
      toastr.success('Event oprettet!');
      title = ''; location = ''; description = ''; capacity = 1;
      await fetchEvents();
    } catch (e) {
      error = 'Serverfejl ved oprettelse';
    }
  }

  async function deleteEvent(id) {
    if (!confirm('Slet dette event?')) return;
    try {
      const res = await fetch(`http://localhost:8080/api/events/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      const data = await res.json();

      if (!res.ok || !data?.success) {
        toastr.error(data?.message || 'Kunne ikke slette event');
        return;
      }
      events = events.filter(e => e.eventID !== id);
      toastr.info('Event slettet');
    } catch (e) {
      toastr.error('Serverfejl ved sletning');
    }
  }
</script>

<h2>Admin • Events</h2>

<form on:submit|preventDefault={createEvent} style="margin-bottom:1rem;">
  <label for="title">Titel</label>
  <input id="title" name="title" type="text" bind:value={title} required /><br>

  <label for="location">Location</label>
  <input id="location" name="location" type="text" bind:value={location} /><br>

  <label for="description">Beskrivelse</label>
  <textarea id="description" name="description" bind:value={description}></textarea><br>

  <label for="capacity">Capacity</label>
  <input id="capacity" name="capacity" type="number" min="1" bind:value={capacity} required /><br>

  <button type="submit">Opret event</button>
</form>



{#if events.length === 0}
  <p>Ingen events endnu.</p>
{:else}
  <ul style="list-style:none; padding:0;">
    {#each events as e}
      <li style="border-bottom:1px solid #ccc; padding:0.5rem 0;">
        <strong>{e.title}</strong> — {e.location}
        <div style="font-size:0.9rem; color:#555;">
          {e.seats_taken}/{e.capacity} pladser optaget
        </div>
        {#if e.description}<div><small>{e.description}</small></div>{/if}
        <button on:click={() => deleteEvent(e.eventID)} style="margin-top:0.3rem;">Slet</button>
      </li>
    {/each}
  </ul>
{/if}



<style>
  h2 { text-align:center; margin-bottom:1.5rem; color: var(--text); }

  form {
    max-width: 520px;
    margin: 0 auto 2rem auto;
    padding: 1rem 1.5rem;
    background: var(--panel);
    border: 1px solid var(--border);
    border-radius: .9rem;
    box-shadow: 0 2px 6px rgba(0,0,0,.25);
  }

  label { display:block; margin-top:.8rem; font-weight:600; color: var(--text); }
  input, textarea {
    width: 100%;
    margin-top:.3rem;
    padding:.55rem .7rem;
    border:1px solid #2d3443;
    border-radius:.5rem;
    font-size:.95rem;
    background:#0f1420;
    color: var(--text);
  }
  textarea { resize: vertical; min-height: 70px; }

  /* submit-knap med accent */
  form button {
    margin-top: 1rem;
    border-color: #1e3a8a;
    background: #1e3a8a;
    color: #e8eefc;
  }
  form button:hover { background:#27449a; border-color:#27449a; }

  ul {
    list-style:none; padding:0; max-width:1100px; margin:0 auto;
    display:grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap:1rem;
  }

  li {
    background: var(--panel);
    border:1px solid var(--border);
    border-radius:.9rem;
    padding:1rem 1.2rem;
    box-shadow:0 2px 6px rgba(0,0,0,.25);
  }
  li strong { color: var(--text); }
  li small, li div { color: var(--muted); }

  li button {
    margin-top:.5rem;
    border-color:#6b1f24;
    background:#2a1416;
    color:#ffb4b7;
  }
  li button:hover { background:#35181b; border-color:#8b2630; }

  p { text-align:center; color: var(--muted); }
</style>

