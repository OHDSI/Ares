<template>
  <Button
    style="width: 130px; height: 30px"
    :size="props.block ? 'block' : 'small'"
    @click="back"
  >
    <svg-icon
      class="text-white text-lg"
      type="mdi"
      :path="mdiArrowLeft"
    ></svg-icon>
    <span class="uppercase text-white text-base">{{ $t("shared.back") }}</span>
  </Button>
</template>

<script setup lang="ts">
import Button from "primevue/button";
import { useRouter } from "vue-router";
import { mdiArrowLeft } from "@mdi/js";
import SvgIcon from "@/shared/ui/svgIcon";

const props = defineProps<Props>();

interface Props {
  block?: boolean;
}

const router = useRouter();
const back = function (): void {
  router.back();
};
</script>

<style scoped></style>
