// Must stay the first import: removes emailed-link tokens from the URL before
// the router or any request can see them (router/urlTokens.js).
import "./router/captureUrlTokens";
import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import router from "./router";
import "./style.css"

const app = createApp(App);
app.use(createPinia());
app.use(router);
app.mount("#app");
