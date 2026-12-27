<template>
  <div
    ref="slide"
    v-bind="attrs"
    role="group"
    aria-roledescription="slide"
    data-carousel-slide
    :aria-label="state.label"
    :data-state="state.current ? 'active' : 'inactive'"
    :inert="state.hidden || undefined"
    :class="carouselItemStyles({ orientation, snap: state.snap }, rootClass)"
    :style="rootStyle"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import { MATCHA_CAROUSEL_KEY } from "./Carousel.context";
  import { carouselItemStyles } from "./Carousel.styles";
  import type { MtCarouselItemSlots } from "./Carousel.types";

  defineSlots<MtCarouselItemSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const carousel = inject(MATCHA_CAROUSEL_KEY, null);

  if (!carousel) {
    throw new Error("MtCarouselItem must be used inside MtCarousel.");
  }

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const slideRef = useTemplateRef<HTMLElement>("slide");

  const orientation = carousel.orientation;

  const state = computed(() => carousel.getSlideState(slideRef.value));
</script>
