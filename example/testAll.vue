<template>
  <div class="container">
    <CesiumMap :accessToken="accessToken" :baseMapConfig="baseMapConfig" :isTerrain="isTerrain"></CesiumMap>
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
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJhMTcxYmZmMi02NzI5LTRhY2YtYWYxYS01NTBjN2I2M2QyNDMiLCJpZCI6MjUxMTE0LCJpYXQiOjE3NzQ0NDY1ODN9.6iGDOc_ZTnNvqF7PjF_m9M83Wb_49xvQn1SwEUN9Mh4";

  // 地图底图配置
const baseMapConfig = {
  baseMapType: "gaode-sat",
  // mapToken: "74cd71da604d3f0d784a1889fbfd0e38",
};
const isTerrain = true
</script>

<style lang="less" scoped>
.container {
  width: 100%;
  height: 100vh;
  position: relative;
}
</style>
