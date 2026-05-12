(function (global) {
  function parseHash(hash) {
    var raw = (hash || "").replace(/^#/, "");
    if (!raw) {
      return {};
    }

    return raw.split("&").reduce(function (acc, pair) {
      var parts = pair.split("=");
      var key = decodeURIComponent(parts[0] || "");
      var value = decodeURIComponent(parts.slice(1).join("=") || "");
      acc[key] = value;
      return acc;
    }, {});
  }

  function createApi(globalObj) {
    return {
      parseHash: parseHash,
      run: function run() {
        var urlParams = parseHash(globalObj.location.hash);
        var featureFlags = {
          disabled: [],
          enabled: []
        };

        JSON.parse(urlParams.disabledFeatures).forEach(function (feature) {
          featureFlags.disabled.push(feature);
        });

        JSON.parse(urlParams.enabledFeatures).forEach(function (feature) {
          featureFlags.enabled.push(feature);
        });

        if (urlParams.indicatorsFile) {
          globalObj.$.getScript(urlParams.indicatorsFile).done(function () {});
        }

        return {
          urlParams: urlParams,
          featureFlags: featureFlags
        };
      }
    };
  }

  global.VulnerableChart = createApi(global);
})(typeof window !== "undefined" ? window : globalThis);
