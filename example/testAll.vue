<template>
  <div class="container">
    <CesiumMap :accessToken="accessToken"></CesiumMap>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";

// import { GCesiumMap } from "../build/my-cesium-tools.es.js";
// import "../build/index.css";
import CesiumMap from "../packages/components/cesiumMap/CesiumMap.vue";

import * as Cesium from "cesium";
import "cesium/Build/Cesium/Widgets/widgets.css";
window.Cesium = Cesium;

const accessToken =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiIyYTkyODY2NC1mN2Y0LTQ4ZWItYjg0Ni0yZDI5ODhlODViYjIiLCJpZCI6MjUxMTE0LCJpYXQiOjE3MzI5NzM0NDR9.0bZsI7DxckoYjYbUypI2smaTpLiTXLDPP-HgsvoR198";
</script>

<style lang="less" scoped>
.container {
  width: 100%;
  height: 100vh;
  position: relative;
}
</style>
