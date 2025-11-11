<script>
  import { onMount, onDestroy } from 'svelte';
  import { io as ioClient } from 'socket.io-client';
  import YourEvents from '../Events/YourEvents.svelte';
  import toastr from 'toastr';

  let events = [];
  let myEventIds = new Set();
  let socket;

  async function loadData() {
    try {
      const [allRes, mineRes] = await Promise.all([
        fetch('http://localhost:8080/api/events', { credentials: 'include' }),
        fetch('http://localhost:8080/api/my-events', { credentials: 'include' })
      ]);

      const [allData, mineData] = await Promise.all([allRes.json(), mineRes.json()]);

      if (!allRes.ok || !allData?.success) {
        throw new Error(allData?.message || 'Kunne ikke hente events');
      }
      if (!mineRes.ok || !mineData?.success) {
        throw new Error(mineData?.message || 'Kunne ikke hente dine events');
      }

      events = allData.events || [];
      myEventIds = new Set((mineData.events || []).map(e => e.eventID));
    } catch (e) {
      toastr.error(e?.message || 'Serveren kunne ikke kontaktes');
    }
  }

  onMount(async () => {
    await loadData();

    socket = ioClient('http://localhost:8080', { withCredentials: true });

    socket.on('event:update', ({ eventID, seats_taken, capacity } = {}) => {
      const i = events.findIndex(e => e.eventID === eventID);
      if (i !== -1) {
        events = [
          ...events.slice(0, i),
          { ...events[i], seats_taken, capacity },
          ...events.slice(i + 1)
        ];
      }
    });
  });

  onDestroy(() => {
    if (socket) socket.disconnect();
  });

  const isFull = (e) => e.seats_taken >= e.capacity;
  const isMine = (e) => myEventIds.has(e.eventID);

  async function join(eventID) {
    try {
      const res = await fetch(`http://localhost:8080/api/events/${eventID}/join`, {
        method: 'POST',
        credentials: 'include'
      });
      const data = await res.json();

      if (!res.ok || !data?.success) {
        toastr.error(data?.message || 'Tilmelding fejlede');
        return;
      }

     
      const i = events.findIndex(e => e.eventID === eventID);
      if (i !== -1) {
        events = [
          ...events.slice(0, i),
          { ...events[i], seats_taken: data.event.seats_taken, capacity: data.event.capacity },
          ...events.slice(i + 1)
        ];
      }

      
      myEventIds.add(eventID);
     
      myEventIds = new Set(myEventIds);

      toastr.success('Du er nu tilmeldt eventet');
    } catch {
      toastr.error('Netværksfejl ved tilmelding');
    }
  }
</script>

<main>
  <h1>Events i Schweiz</h1>

  {#if events.length === 0}
    <p>Ingen events fundet.</p>
  {:else}
    <ul>
      {#each events as e}
        <li>
          <strong>{e.title}</strong><br>
          <em>{e.location}</em><br>
          <small>{e.description}</small><br>
          <small>{e.seats_taken}/{e.capacity} pladser optaget</small><br>

          {#if isMine(e)}
            <button disabled>Allerede tilmeldt</button>
          {:else if isFull(e)}
            <button disabled>Fuldt</button>
          {:else}
            <button on:click={() => join(e.eventID)}>Tilmeld</button>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}

  <YourEvents
    on:unjoined={(e) => {
      const id = e.detail.eventID;
      myEventIds.delete(id);
      
      myEventIds = new Set(myEventIds);
    }}
  />
</main>





<style>
  main {
    padding: 2rem;
    background: #0d0f15;
    color: #e0e6f0;
    min-height: 100vh;
  }

  h1 {
    text-align: center;
    font-size: 2.4rem;
    margin-bottom: 2rem;
    font-weight: 700;
  }

  /* 🔹 GRID-LAYOUT til events */
  ul {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); /* 3 pr. række hvis plads */
    gap: 1.5rem;
    list-style: none;
    padding: 0;
    margin: 0 auto;
    max-width: 1000px; /* centrér og begræns bredden */
  }

  li {
    background: #1a1f29;
    border: 1px solid #2a3242;
    border-radius: 0.8rem;
    padding: 1.3rem;
    box-shadow: 0 2px 6px rgba(0,0,0,0.25);
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }

  li:hover {
    transform: translateY(-3px);
    box-shadow: 0 4px 10px rgba(0,0,0,0.4);
  }

  strong {
    font-size: 1.1rem;
    color: #fff;
  }

  em {
    color: #aaa;
    margin-bottom: 0.3rem;
  }

  small {
    color: #999;
    display: block;
    margin-top: 0.3rem;
  }

  button {
    margin-top: 0.8rem;
    background: #2563eb;
    border: none;
    color: #fff;
    padding: 0.5rem 1rem;
    border-radius: 0.4rem;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s;
  }

  button:hover:not(:disabled) {
    background: #1d4ed8;
  }

  button:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
</style>


