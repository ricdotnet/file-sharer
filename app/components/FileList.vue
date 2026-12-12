<template>
  <div class="icons">
    <IconButton @click="view = 'grid'">
      <TableCellsIcon
        class="icon"
        :class="view === 'grid' ? 'active-view' : ''"
      />
    </IconButton>
    <div v-if="config.public.listViewEnabled">
      <IconButton @click="view = 'list'">
        <ListBulletIcon
          class="icon"
          :class="view === 'list' ? 'active-view' : ''"
        />
      </IconButton>
    </div>
  </div>
  <div>
    <div class="filter-wrapper">
      <Input
        id="filter"
        v-model="filterInput"
        name="filter"
        placeholder="Filter your files"
      />
      <Button
        label="Media"
        :class="fileStore.isMediaFilter && 'selected'"
        @click="() => onClickMediaFilterButton()"
      />
      <Button
        v-if="selectedFiles().length > 0"
        :label="`Delete (${selectedFiles().length})`"
        @click="(e: MouseEvent) => onClickDeleteSelected(e)"
      />
      <IconButton
        v-if="isFilterActive()"
        class="clear-filters-button"
        @click="clearFilters()"
      >
        <XCircleIcon class="icon" />
        Clear filters
      </IconButton>
    </div>

    <div
      v-if="view === 'grid'"
      class="files-container"
    >
      <FileCard
        v-for="file in filteredFiles(filter)"
        :key="file.id"
        :file="file"
      />
    </div>
    <div v-else>
      <div
        v-for="file in filteredFiles(filter)"
        :key="file.id"
      >
        {{ file }}
      </div>
    </div>

    <div
      v-if="!filteredFiles().length"
      class="no-files"
    >
      You have no files stored with us.
    </div>
  </div>
</template>

<script setup lang="ts">
  import {
    ListBulletIcon,
    TableCellsIcon,
    XCircleIcon,
  } from '@heroicons/vue/16/solid';

  import { useFileStore, useToaster, useUserStore, watch } from '#imports';
  import FileCard from '~/components/FileCard.vue';
  import IconButton from '~/components/IconButton.vue';
  import Input from '~/components/Input.vue';

  const router = useRouter();
  const route = useRoute();

  type View = 'grid' | 'list';

  const view = ref<View>('grid');
  const filterInput = ref('');
  const filter = ref('');

  const { authToken } = useUserStore();
  const fileStore = useFileStore();
  const {
    filteredFiles,
    fetchFiles,
    updateMediaFilter,
    selectedFiles,
    removeFile,
  } = useFileStore();
  const { addToast } = useToaster();

  const config = useRuntimeConfig();
  const debounce = useDebounce();

  onBeforeMount(async () => {
    await fetchFiles();
  });

  onMounted(() => {
    if (route.query.media === 'true') {
      updateMediaFilter(true);
    }

    if (route.query.q) {
      filterInput.value = route.query.q as string;
    }
  });

  watch(filterInput, () => {
    console.log(filterInput.value);
    if (filterInput.value === '') {
      router.push({ query: { ...route.query, q: undefined } });
      return;
    }

    router.push({
      query: { ...route.query, q: filterInput.value },
    });

    debounce(() => {
      filter.value = filterInput.value;
    });
  });

  function onClickMediaFilterButton() {
    const mediaQuery = route.query.media;

    const mediaFilterBool = updateMediaFilter(mediaQuery !== 'true');

    router.push({
      query: { ...route.query, media: mediaFilterBool ? 'true' : undefined },
    });
  }

  async function onClickDeleteSelected(event: MouseEvent) {
    event.stopPropagation();

    const confirmDelete = confirm(
      'Are you sure you want to delete the selected files?',
    );
    if (!confirmDelete) {
      return;
    }

    const ids = selectedFiles().map((file) => file.id);

    try {
      await request({
        url: '/api/files',
        method: 'DELETE',
        headers: { authorization: authToken! },
        data: ids,
      });
    } catch {
      addToast({
        type: 'error',
        message: 'Error while trying to delete the file',
      });

      return;
    }

    for (const id of ids) {
      removeFile(id);
    }

    addToast({
      message: 'Selected files deleted successfully',
      type: 'success',
    });
  }

  function isFilterActive() {
    return route.query.q || route.query.media;
  }

  function clearFilters() {
    filterInput.value = '';
    filter.value = '';

    router.push({ query: {} });

    updateMediaFilter(false);
  }
</script>

<style scoped>
  .loading {
    display: flex;
    justify-content: center;
    margin-top: 2rem;
  }

  .files-container {
    margin-top: 2rem;
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.25rem;
  }

  @media (min-width: 768px) and (max-width: 1024px) {
    .files-container {
      grid-template-columns: 1fr 1fr;
    }
  }

  @media (min-width: 1024px) {
    .files-container {
      grid-template-columns: 1fr 1fr 1fr;
    }
  }

  .icons {
    margin-top: 1rem;
    display: flex;
    gap: 0.2rem;
  }

  .icon {
    width: 1.5rem;
    height: 1.5rem;
    opacity: 50%;
  }

  .active-view {
    opacity: 100%;
  }

  .no-files {
    margin-top: 2rem;
    font-size: 1.25rem;
  }

  .filter-wrapper {
    margin-top: 2rem;
    display: flex;
    gap: 1rem;
  }

  .selected {
    outline: 2px solid var(--teal-70);
    outline-offset: -7px;
  }

  .clear-filters-button {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    border: 1px solid var(--zinc-90);
    padding-inline: 1rem;
    border-radius: 0.5rem;
  }
</style>
