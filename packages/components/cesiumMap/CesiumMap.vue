<!-- CesiumMap.vue -->
<template>
  <div ref="containerRef" id="mapContainer" class="cs-cesium-map"></div>
  <slot></slot>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import * as Cesium from "cesium";
import "cesium/Build/Cesium/Widgets/widgets.css";

defineOptions({
  name: "CsCesiumMap",
});

const props = defineProps({
  // Cesium token
  accessToken: String,

  // 底图
  baseMapConfig: {
    type: Object,
    default: () => ({
      baseMapType: "tianditu-sat",
      mapToken: "74cd71da604d3f0d784a1889fbfd0e38",
    }),
  },

  // 地形
  isTerrain: Boolean,
  default: () => false,

  // 地图配置
  cesiumConfig: {
    type: Object,
    default: () => ({
      infoBox: false, // 禁用沙箱，解决控制台报错
      shouldAnimate: true,
      timeline: false, // 时间轴控件
      animation: false, // 动画控件
      geocoder: false, // 搜索按钮
      homeButton: false, // 主页按钮
      sceneModePicker: false, // 投影方式按钮
      baseLayerPicker: false, // 图层选择按钮
      navigationHelpButton: false, // 帮助手势按钮
      fullscreenButton: false, // 全屏按钮
      creditContainer: document.createElement("div"), //指定版权容器为一个空div，隐藏版权信息
    }),
  },
});

interface PointOptions {
  id?: string;
  lon: number;
  lat: number;
  height?: number;
  size?: number;
  color?: string;
  label?: string;
}

interface dataSourceOptions {
  stroke?: Cesium.Color;
  strokeWidth?: number;
  fill?: Cesium.Color;
  clampToGround?: boolean;
  flyTo?: boolean;
  heading?: number;
  pitch?: number;
  range?: number;
}

interface ImageryLayerOptions {
  url: string;
  maximumLevel?: number;
  minimumLevel?: number;
}

const emit = defineEmits([
  "ready",
  "click",
  "dblclick",
  "mousemove",
  "cameraChanged",
  "error",
]);

const containerRef = ref(null);
let viewer: Cesium.Viewer | null = null;

// ========== 实例管理 ==========
onMounted(async () => {
  try {
    if (!containerRef.value) return;

    // 设置 Token
    if (props.accessToken) {
      Cesium.Ion.defaultAccessToken = props.accessToken;
    }

    // 创建 Viewer
    viewer = new Cesium.Viewer(containerRef.value, props.cesiumConfig);

    // 加载地图底图
    loadBaseMap();

    // 加载地形
    loadBaseTerrain(props.isTerrain)

    // 设置鼠标交互
    setupMouseInteraction();

    // 触发 ready 事件
    emit("ready", viewer);
  } catch (e) {
    emit("error", e);
  }
});

onUnmounted(() => {
  if (viewer) {
    viewer.destroy();
    viewer = null;
  }
});

// ========== 配置方法 ==========

// 加载底图
const loadBaseMap = async () => {
  if (!viewer) {
    console.log("请检查viewer");
    return;
  }

  // 如果未指定底图类型，保留 Cesium 默认底图
  if (!props.baseMapConfig.baseMapType) {
    return;
  }

  const imageryLayers = viewer.imageryLayers;
  // 移除所有图层（包括默认底图）
  imageryLayers.removeAll();

  let provider;

  switch (props.baseMapConfig.baseMapType) {
    case "gaode-amap":
      // 高德矢量
      provider = new Cesium.UrlTemplateImageryProvider({
        url: "https://webrd01.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}",
        maximumLevel: 18,
      });
      break;
    case "gaode-sat":
      // 高德影像
      provider = new Cesium.UrlTemplateImageryProvider({
        url: "https://webst02.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}",
        maximumLevel: 18,
      });
      break;

    case "google-amap":
      // 谷歌矢量
      provider = new Cesium.UrlTemplateImageryProvider({
        url: "https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}",
        maximumLevel: 20,
      });
      break;
    case "google-sat":
      // 谷歌影像
      provider = new Cesium.UrlTemplateImageryProvider({
        url: "https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}",
        maximumLevel: 20,
      });
      break;

    case "tianditu-amap":
      // 天地图矢量
      const tk = props.baseMapConfig.mapToken || "";
      provider = new Cesium.UrlTemplateImageryProvider({
        url: `http://t0.tianditu.gov.cn/DataServer?T=vec_w&x={x}&y={y}&l={z}&tk=${tk}`,
        maximumLevel: 18,
      });
      break;
    case "tianditu-sat":
      // 天地图影像
      const satTk = props.baseMapConfig.mapToken || "";
      provider = new Cesium.UrlTemplateImageryProvider({
        url: `http://t{s}.tianditu.gov.cn/img_wmts/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILECOL={x}&TILEROW={y}&TILEMATRIX={z}&tk=${satTk}`,
        subdomains: ["0", "1", "2", "3", "4", "5", "6", "7"],
        minimumLevel: 1,
        maximumLevel: 18,
      });
      break;

    default:
      return;
  }

  if (provider) {
    imageryLayers.addImageryProvider(provider);
  }
};

const loadBaseTerrain = async (isTerrain: boolean) => {
  if (!viewer) {
    console.log("请检查viewer");
    return;
  }

  if (!isTerrain) {
    viewer.terrainProvider = new Cesium.EllipsoidTerrainProvider();
    return;
  }

  try {
    // 使用 Cesium Ion 官方地形服务
    const terrain = await Cesium.CesiumTerrainProvider.fromIonAssetId(1, {
      requestVertexNormals: true,
      requestWaterMask: true,
    });
    viewer.terrainProvider = terrain;
  } catch (err) {
    console.error("地形加载失败", err);
    // 失败时回退到无地形
    viewer.terrainProvider = new Cesium.EllipsoidTerrainProvider();
  }
};

// 设置鼠标交互
const setupMouseInteraction = () => {
  if (!viewer) {
    console.log("请检查viewer");
    return;
  }

  const scene = viewer.scene;
  const screenSpaceEventHandler = new Cesium.ScreenSpaceEventHandler(
    scene.canvas
  );

  // 点击事件
  screenSpaceEventHandler.setInputAction((movement: any) => {
    const cartesian = scene.camera.pickEllipsoid(
      movement.position,
      scene.globe.ellipsoid
    );
    if (cartesian) {
      const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
      const lon = Cesium.Math.toDegrees(cartographic.longitude);
      const lat = Cesium.Math.toDegrees(cartographic.latitude);
      emit("click", {
        lon,
        lat,
        height: cartographic.height,
        position: movement.position,
      });
    }
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

  // 双击事件
  screenSpaceEventHandler.setInputAction((movement: any) => {
    const cartesian = scene.camera.pickEllipsoid(
      movement.position,
      scene.globe.ellipsoid
    );
    if (cartesian) {
      const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
      const lon = Cesium.Math.toDegrees(cartographic.longitude);
      const lat = Cesium.Math.toDegrees(cartographic.latitude);
      emit("dblclick", {
        lon,
        lat,
        height: cartographic.height,
        position: movement.position,
      });
    }
  }, Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK);

  // 鼠标移动事件
  screenSpaceEventHandler.setInputAction((movement: any) => {
    const cartesian = scene.camera.pickEllipsoid(
      movement.endPosition,
      scene.globe.ellipsoid
    );
    if (cartesian) {
      const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
      const lon = Cesium.Math.toDegrees(cartographic.longitude);
      const lat = Cesium.Math.toDegrees(cartographic.latitude);
      emit("mousemove", {
        lon,
        lat,
        height: cartographic.height,
        position: movement.endPosition,
      });
    }
  }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

  // 相机变化事件
  scene.camera.changed.addEventListener(() => {
    emit("cameraChanged", {
      position: scene.camera.position,
      heading: scene.camera.heading,
      pitch: scene.camera.pitch,
      roll: scene.camera.roll,
    });
  });
};

// ========== 打点方法 ==========
const addPoint = (options: PointOptions) => {
  if (!viewer) {
    console.log("请检查viewer");
    return;
  }
  const entity = viewer.entities.add({
    id: options.id,
    position: Cesium.Cartesian3.fromDegrees(
      options.lon,
      options.lat,
      options.height || 0
    ),
    point: {
      pixelSize: options.size || 10,
      color: Cesium.Color.fromCssColorString(options.color || "#3388ff"),
      outlineColor: Cesium.Color.WHITE,
      outlineWidth: 2,
      heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
    },
    label: options.label
      ? {
          text: options.label,
          font: "14px sans-serif",
          fillColor: Cesium.Color.WHITE,
          outlineColor: Cesium.Color.BLACK,
          outlineWidth: 2,
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
          pixelOffset: new Cesium.Cartesian2(0, -15),
          heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
        }
      : undefined,
  });
  return entity;
};

// ========== 加载GeoJSON 方法 ==========
const loadGeoJson = async (
  url: string | object,
  options: dataSourceOptions = {}
) => {
  if (!viewer) {
    console.log("请检查viewer");
    return;
  }
  const dataSource = await Cesium.GeoJsonDataSource.load(url, {
    stroke: options.stroke || Cesium.Color.BLUE,
    strokeWidth: options.strokeWidth || 2,
    fill: options.fill || Cesium.Color.TRANSPARENT,
    clampToGround: options.clampToGround || false,
  });
  viewer.dataSources.add(dataSource);

  // 定位到数据范围
  if (options.flyTo !== false) {
    viewer.flyTo(dataSource, {
      offset: new Cesium.HeadingPitchRange(
        options.heading || 0, //  heading 朝向北
        options.pitch || -0.35, //  pitch 俯视角度（-90度完全朝下）
        options.range || 0 //  range 距离目标的高度，自动
      ),
    });
  }

  return dataSource;
};

const addGeoJson = (geojson: string | object, options = {}) => {
  return loadGeoJson(geojson, options);
};

const removeGeoJson = (dataSource: Cesium.GeoJsonDataSource) => {
  if (!viewer) {
    console.log("请检查viewer");
    return;
  }
  viewer.dataSources.remove(dataSource);
};

// ========== 批量打点方法 ==========
const addPoints = (points: PointOptions[]) => {
  const entities: Cesium.Entity[] = [];
  points.forEach((point) => {
    if (!viewer) {
      console.log("请检查viewer");
      return;
    }
    const entity = viewer.entities.add({
      id: point.id,
      position: Cesium.Cartesian3.fromDegrees(
        point.lon,
        point.lat,
        point.height || 0
      ),
      point: {
        pixelSize: point.size || 10,
        color: Cesium.Color.fromCssColorString(point.color || "#3388ff"),
        outlineColor: Cesium.Color.WHITE,
        outlineWidth: 2,
        heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
      },
      label: point.label
        ? {
            text: point.label,
            font: "14px sans-serif",
            fillColor: Cesium.Color.WHITE,
            outlineColor: Cesium.Color.BLACK,
            outlineWidth: 2,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            pixelOffset: new Cesium.Cartesian2(0, -15),
            heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
          }
        : undefined,
    });
    entities.push(entity);
  });
  return entities;
};

const clearPoints = () => {
  if (!viewer) {
    console.log("请检查viewer");
    return;
  }
  viewer.entities.removeAll();
};

// ========== 影像图层方法 ==========
const addImageryLayer = (options: ImageryLayerOptions) => {
  if (!viewer) {
    console.log("请检查viewer");
    return;
  }
  const provider = new Cesium.UrlTemplateImageryProvider({
    url: options.url,
    maximumLevel: options.maximumLevel || 18,
    minimumLevel: options.minimumLevel || 0,
  });
  const layer = viewer.imageryLayers.addImageryProvider(provider);
  return layer;
};

interface TilesetOptions {
  url: string;
  maximumScreenSpaceError?: number;
  flyTo?: boolean;
}
// ========== 3D Tiles方法 ==========
const add3DTiles = async (options: TilesetOptions) => {
  if (!viewer) {
    console.log("请检查viewer");
    return;
  }
  const tileset = await Cesium.Cesium3DTileset.fromUrl(options.url, {
    maximumScreenSpaceError: options.maximumScreenSpaceError ?? 16,
  });

  viewer.scene.primitives.add(tileset);

  if (options.flyTo !== false) {
    viewer.zoomTo(
      tileset,
      new Cesium.HeadingPitchRange(0, -0.5, tileset.boundingSphere.radius * 2)
    );
  }

  return tileset;
};

interface FlyToOptions {
  lon: number;
  lat: number;
  height: number;
  heading?: number;
  pitch?: number;
  roll?: number;
  duration?: number;
}
// ========== 飞行方法 ==========
const flyTo = (options: FlyToOptions) => {
  if (!viewer) {
    console.log("请检查viewer");
    return;
  }
  const { lon, lat, height, heading, pitch, roll, duration } = options;
  viewer.camera.flyTo({
    destination: Cesium.Cartesian3.fromDegrees(lon, lat, height),
    orientation: {
      heading: Cesium.Math.toRadians(heading || 0),
      pitch: Cesium.Math.toRadians(pitch || -0.5),
      roll: Cesium.Math.toRadians(roll || 0),
    },
    duration: duration || 3,
  });
};

// ========== 缩放方法 ==========
const zoomIn = () => {
  if (!viewer) {
    console.log("请检查viewer");
    return;
  }
  viewer.camera.zoomIn(viewer.camera.positionCartographic.height * 0.2);
};

const zoomOut = () => {
  if (!viewer) {
    console.log("请检查viewer");
    return;
  }
  viewer.camera.zoomOut(viewer.camera.positionCartographic.height * 0.2);
};

// ========== 销毁方法 ==========
const destroy = () => {
  if (viewer) {
    viewer.destroy();
    viewer = null;
  }
};

// ========== 工具方法 ==========
const getViewer = () => viewer;

// ========== 屏幕坐标转经纬度 ==========
const screenToCoord = (screenPosition: Cesium.Cartesian2) => {
  if (!viewer) {
    console.log("请检查viewer");
    return null;
  }

  const ray = viewer.camera.getPickRay(screenPosition);
  if (!ray) return null;

  const cartesian = viewer.scene.globe.pick(ray, viewer.scene);
  if (!cartesian) return null;

  const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
  return {
    lon: Cesium.Math.toDegrees(cartographic.longitude),
    lat: Cesium.Math.toDegrees(cartographic.latitude),
    height: cartographic.height,
  };
};

// 暴露方法和实例
defineExpose({
  getViewer,
  destroy,
  addPoint,
  addPoints,
  clearPoints,
  loadGeoJson,
  addGeoJson,
  removeGeoJson,
  addImageryLayer,
  add3DTiles,
  flyTo,
  zoomIn,
  zoomOut,
  screenToCoord,
  loadBaseMap,
});
</script>

<style scoped lang="less">
.cs-cesium-map {
  width: 100%;
  height: 100%;
}
</style>

<style>
body {
  margin: 0;
  padding: 0;
}
</style>
