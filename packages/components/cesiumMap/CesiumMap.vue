<!-- CesiumMap.vue -->
<template>
    <div ref="containerRef" id="mapContainer" class="bq-cesium-map"></div>
    <slot></slot>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import * as Cesium from "cesium";
import "cesium/Build/Cesium/Widgets/widgets.css";

defineOptions({
    name: "GCesiumMap",
});

const props = defineProps({
    // Cesium 配置
    accessToken: String,

    // 地图配置
    mapConfig: {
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
        }),
    },
});

const emit = defineEmits(["ready", "click", "error"]);

const containerRef = ref(null);
let viewer = null;

// ========== 实例管理 ==========
onMounted(() => {
    try {
        // 设置 Token
        if (props.accessToken) {
            Cesium.Ion.defaultAccessToken = props.accessToken;
        }

        // 创建 Viewer
        viewer = new Cesium.Viewer(containerRef.value, props.mapConfig);
        console.log("3333", viewer);

        viewer._cesiumWidget._creditContainer.style.display = "none";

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

// ========== 打点方法 ==========
const addPoint = (options) => {
    const entity = viewer.entities.add({
        id: options.id,
        position: Cesium.Cartesian3.fromDegrees(options.lon, options.lat, options.height || 0),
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

const addPoints = (list) => {
    return list.map((item) => addPoint(item));
};

const clearPoints = () => {
    viewer.entities.removeAll();
};

// ========== 加载GeoJSON 方法 ==========
const loadGeoJson = async (url, options = {}) => {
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
                options.range || 0, //  range 距离目标的高度，自动
            ),
        });
    }

    return dataSource;
};

const addGeoJson = (geojson, options = {}) => {
    return loadGeoJson(geojson, options);
};

const removeGeoJson = (dataSource) => {
    viewer.dataSources.remove(dataSource);
};

// ========== 加载图层方法 ==========
const addImageryLayer = (options) => {
    let provider;
    if (options.type === "wms") {
        provider = new Cesium.WebMapServiceImageryProvider({
            url: options.url,
            layers: options.layers,
        });
    } else {
        provider = new Cesium.UrlTemplateImageryProvider({
            url: options.url,
        });
    }
    return viewer.imageryLayers.addImageryProvider(provider);
};

// ========== 3D Tiles 方法 ==========
const add3DTiles = async (url, options = {}) => {
    const tileset = await Cesium.Cesium3DTileset.fromUrl(url);
    viewer.scene.primitives.add(tileset);

    if (options.flyTo !== false) {
        viewer.flyTo(tileset);
    }

    return tileset;
};

// ========== 相机方法 ==========
const flyTo = (lon, lat, height, options = {}) => {
    viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(lon, lat, height),
        duration: options.duration || 2,
        orientation: {
            heading: Cesium.Math.toRadians(options.heading || 0),
            pitch: Cesium.Math.toRadians(options.pitch || -90),
            roll: options.roll || 0,
        },
    });
};

const zoomIn = () => {
    viewer.camera.zoomIn(viewer.camera.positionCartographic.height * 0.5);
};

const zoomOut = () => {
    viewer.camera.zoomOut(viewer.camera.positionCartographic.height * 0.5);
};

// ========== 工具方法 ==========
const getViewer = () => viewer;

const screenToCoord = (screenPosition) => {
    const ray = viewer.camera.getPickRay(screenPosition);
    const cartesian = viewer.scene.globe.pick(ray, viewer.scene);
    if (cartesian) {
        const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
        return {
            lon: Cesium.Math.toDegrees(cartographic.longitude),
            lat: Cesium.Math.toDegrees(cartographic.latitude),
            height: cartographic.height,
        };
    }
    return null;
};

// 暴露方法和实例
defineExpose({
    getViewer,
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
});
</script>

<style scoped lang="less">
.bq-cesium-map {
    width: 100%;
    height: 100%;
}
</style>

<style>
body {
    margin: 0;
    padding: 0;
    /* overflow: hidden; */
}
</style>
