Component({
  options: {
    styleIsolation: "apply-shared"
  },
  properties: {
    unit: {
      type: Object,
      value: {}
    },
    guestMode: {
      type: Boolean,
      value: false
    }
  },
  methods: {
    handleTap() {
      this.triggerEvent("tapunit", this.properties.unit);
    }
  }
});
