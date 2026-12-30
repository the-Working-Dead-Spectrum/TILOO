<template>
  <div class="space-y-section">
    <header class="mb-gutter-lg">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
        <div>
          <h1 class="font-headline text-headline-lg text-ink">Support</h1>
          <p class="font-body text-body-md text-muted-text mt-gutter-xs">
            Gestion des tickets de support et réponses aux familles.
          </p>
        </div>
      </div>
    </header>

    <div v-if="loading" class="flex items-center justify-center py-gutter-xl">
      <LoadingSkeleton variant="rows" :count="5" />
    </div>

    <div v-else-if="error" class="rounded-lg p-gutter-md bg-error-container text-on-error-container">
      <span class="font-body text-body-md">{{ error }}</span>
    </div>

    <div v-else>
      <div class="grid grid-cols-1 xl:grid-cols-4 gap-gutter-lg">
        <!-- Tickets list -->
        <div class="xl:col-span-3">
          <article class="rounded-lg border border-border bg-surface p-gutter-lg shadow-sm">
            <h2 class="font-title text-title-md text-ink mb-gutter-md">Tickets</h2>

            <div v-if="tickets.length === 0" class="py-gutter-xl text-center">
              <span class="material-symbols-outlined text-[48px] text-muted-text" aria-hidden="true">support</span>
              <p class="mt-gutter-md font-body text-body-md text-muted-text">Aucun ticket trouvé.</p>
            </div>

            <div v-else class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="border-b border-border">
                    <th class="pb-gutter-md font-label text-label-sm text-muted-text">Sujet</th>
                    <th class="pb-gutter-md font-label text-label-sm text-muted-text">Statut</th>
                    <th class="pb-gutter-md font-label text-label-sm text-muted-text">Créé le</th>
                    <th class="pb-gutter-md font-label text-label-sm text-muted-text">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="ticket of tickets" :key="ticket.id" class="border-b border-border/60 hover:bg-surface-container-low transition-colors">
                    <td data-label="Sujet" class="py-gutter-sm font-body text-body-md text-ink">{{ ticket.title }}</td>
                    <td data-label="Statut" class="py-gutter-sm">
                      <span
                        :class="{
                          'bg-success-container text-on-success': ticket.status === 'resolu',
                          'bg-warning-container text-on-warning': ticket.status === 'en_cours',
                          'bg-border text-muted-text': ticket.status === 'ouvert'
                        }"
                        class="px-gutter-xs py-gutter-xs rounded-md text-xs font-label"
                      >
                        {{ ticket.status }}
                      </span>
                    </td>
                    <td data-label="Créé le" class="py-gutter-sm font-body text-body-md text-muted-text">
                      {{ new Date(ticket.createdAt).toLocaleDateString('fr-FR') }}
                    </td>
                    <td data-label="Actions" class="py-gutter-sm">
                      <button
                        @click="openTicketDetail(ticket.id)"
                        class="px-gutter-sm py-gutter-xs rounded-md border border-border text-label-sm font-label text-muted-text hover:bg-surface-container-low transition-colors"
                      >
                        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">open_in_new</span>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </article>
        </div>

        <!-- Ticket detail -->
        <div v-if="selectedTicket" class="xl:col-span-1">
          <article class="rounded-lg border border-border bg-surface p-gutter-lg shadow-sm sticky top-gutter-lg">
            <h2 class="font-title text-title-md text-ink mb-gutter-md">Détail du ticket</h2>
            <div class="space-y-gutter-md">
              <div>
                <p class="font-label text-label-sm text-muted-text">Sujet</p>
                <p class="font-body text-body-md text-ink">{{ selectedTicket.title }}</p>
              </div>
              <div>
                <p class="font-label text-label-sm text-muted-text">Statut</p>
                <span
                  :class="{
                    'text-success': selectedTicket.status === 'resolu',
                    'text-warning': selectedTicket.status === 'en_cours',
                    'text-muted-text': selectedTicket.status === 'ouvert'
                  }"
                  class="font-label text-label-sm"
                >
                  {{ selectedTicket.status }}
                </span>
              </div>
              <div>
                <p class="font-label text-label-sm text-muted-text">Famille</p>
                <p class="font-body text-body-md text-muted-text">{{ selectedTicket.familyId || '—' }}</p>
              </div>
              <div v-if="selectedTicket.description">
                <p class="font-label text-label-sm text-muted-text">Description</p>
                <p class="font-body text-body-md text-muted-text">{{ selectedTicket.description }}</p>
              </div>

              <div v-if="selectedTicket.messages && selectedTicket.messages.length > 0">
                <p class="font-label text-label-sm text-muted-text mb-gutter-sm">Messages</p>
                <div class="space-y-gutter-sm max-h-[300px] overflow-y-auto">
                  <div
                    v-for="msg of selectedTicket.messages"
                    :key="msg.id"
                    class="p-gutter-sm rounded-md"
                    :class="{ 'bg-surface-container-low': msg.internal, 'bg-brand-soft text-on-primary': !msg.internal }"
                  >
                    <p class="font-label text-label-xs text-muted-text">{{ msg.authorEmail }} ({{ msg.authorRole }})</p>
                    <p class="font-body text-body-sm">{{ msg.content }}</p>
                    <p class="font-label text-label-xs text-muted-text">{{ new Date(msg.createdAt).toLocaleString('fr-FR') }}</p>
                  </div>
                </div>
              </div>

              <div v-if="selectedTicket.status !== 'resolu'" class="pt-gutter-md border-t border-border/60">
                <p class="font-label text-label-sm text-muted-text mb-gutter-sm">Nouvelle réponse</p>
                <form @submit.prevent="sendResponse" class="space-y-gutter-sm">
                  <div class="flex flex-col gap-gutter-xs">
                    <label class="font-label text-label-sm text-ink">Votre message</label>
                    <textarea
                      v-model="responseContent"
                      rows="3"
                      class="w-full min-h-[88px] px-gutter-lg rounded-md border border-border bg-surface text-ink font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
                      required
                    ></textarea>
                  </div>
                  <label class="flex items-center gap-gutter-xs cursor-pointer">
                    <input
                      type="checkbox"
                      v-model="responseInternal"
                      class="rounded border-border text-brand-teal focus:ring-0"
                    />
                    <span class="font-body text-body-sm text-muted-text">Note interne (invisible pour la famille)</span>
                  </label>
                  <button
                    type="submit"
                    :disabled="sendingResponse"
                    class="w-full min-h-[44px] px-gutter-lg rounded-md bg-brand-teal text-on-primary font-label text-label-sm hover:bg-brand-soft transition-colors disabled:bg-surface-container-low disabled:text-muted-text"
                  >
                    {{ sendingResponse ? 'Envoi...' : 'Envoyer' }}
                  </button>
                </form>
              </div>
              <div v-else class="pt-gutter-md border-t border-border/60">
                <span class="font-label text-label-xs text-success">Ticket résolu — aucune réponse possible.</span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { dashboardApi } from '~/utils/api';
import LoadingSkeleton from '~/components/ui/LoadingSkeleton.vue';

const tickets = ref([]);
const selectedTicket = ref(null);
const loading = ref(false);
const error = ref<string | null>(null);
const responseContent = ref('');
const responseInternal = ref(false);
const sendingResponse = ref(false);

onMounted(async () => {
  loading.value = true;
  try {
    tickets.value = await dashboardApi.getSupportTickets();
  } catch (e) {
    error.value = e?.message || 'Erreur lors du chargement';
  } finally {
    loading.value = false;
  }
});

async function openTicketDetail(ticketId: string) {
  try {
    selectedTicket.value = await dashboardApi.getSupportTicketDetail(ticketId);
  } catch (e) {
    error.value = e?.message || 'Erreur lors du chargement du ticket';
  }
}

async function sendResponse() {
  if (!selectedTicket.value || !responseContent.value.trim()) return;
  sendingResponse.value = true;
  try {
    await dashboardApi.createTicketMessage({
      ticketId: selectedTicket.value.id,
      content: responseContent.value,
      internal: responseInternal.value,
    });
    responseContent.value = '';
    responseInternal.value = false;
    selectedTicket.value = await dashboardApi.getSupportTicketDetail(selectedTicket.value.id);
  } catch (e) {
    error.value = e?.message || 'Erreur lors de l\'envoi de la réponse';
  } finally {
    sendingResponse.value = false;
  }
}
</script>