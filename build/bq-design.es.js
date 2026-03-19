import { defineComponent as r, createElementBlock as c, openBlock as a, createElementVNode as _ } from "vue";
const l = { class: "bq-button" }, u = /* @__PURE__ */ r({
  name: "BqButton",
  __name: "Button",
  setup(t) {
    return (e, n) => (a(), c("div", l, [...n[0] || (n[0] = [
      _("span", null, "-测试按钮-6", -1)
    ])]));
  }
}), p = (t, e) => {
  const n = t.__vccOpts || t;
  for (const [o, s] of e)
    n[o] = s;
  return n;
}, m = /* @__PURE__ */ p(u, [["__scopeId", "data-v-b72d8b79"]]), i = (t) => (t.install = (e) => {
  const n = t.name;
  n && e.component(n, t);
}, t), d = i(m);
export {
  d as BqButton
};
