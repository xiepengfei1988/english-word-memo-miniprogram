import Vue from "vue";
import Vuex from "vuex";
import { getToken, setToken, clearToken } from "../utils/storage";

Vue.use(Vuex);

export default new Vuex.Store({
  state: {
    token: getToken(),
    profile: null
  },
  mutations: {
    setToken(state, token) {
      state.token = token;
      setToken(token);
    },
    clearAuth(state) {
      state.token = "";
      state.profile = null;
      clearToken();
    },
    setProfile(state, profile) {
      state.profile = profile;
    }
  }
});
