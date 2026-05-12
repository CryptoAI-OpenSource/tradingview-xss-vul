const fs = require("fs");
const path = require("path");
const vm = require("vm");

const baseDir = __dirname;
const vulnerableSource = fs.readFileSync(path.join(baseDir, "vulnerable.js"), "utf8");

function buildContext(hash) {
  const context = {
    console,
    window: null,
    document: {
      cookie: "session=demo-session; theme=light",
      body: {
        attributes: {},
        setAttribute(name, value) {
          this.attributes[name] = value;
        }
      },
      getElementById(id) {
        if (id !== "result") {
          return null;
        }
        return {
          textContent: "payload.js not executed"
        };
      }
    },
    location: {
      hash,
      origin: "https://demo.exchange.local"
    },
    __loadedScripts: []
  };

  context.$ = {
    getScript(scriptUrl) {
      const resolvedPath = path.resolve(baseDir, scriptUrl);
      const payloadSource = fs.readFileSync(resolvedPath, "utf8");
      context.__loadedScripts.push(scriptUrl);
      vm.runInContext(payloadSource, context, { filename: scriptUrl });
      return {
        done(callback) {
          callback();
        }
      };
    }
  };

  context.window = context;
  vm.createContext(context);
  vm.runInContext(vulnerableSource, context, { filename: "vulnerable.js" });
  return context;
}

function runCase(name, hash) {
  const context = buildContext(hash);
  let error = null;

  try {
    context.VulnerableChart.run();
  } catch (err) {
    error = err;
  }

  return {
    name,
    error: error ? error.message : null,
    loadedScripts: context.__loadedScripts,
    xssResult: context.__xss_result || null,
    bodyAttributes: context.document.body.attributes
  };
}

const cases = [
  runCase(
    "missing-json-params",
    "#indicatorsFile=payload.js"
  ),
  runCase(
    "valid-exploit-chain",
    "#disabledFeatures=[]&enabledFeatures=[]&indicatorsFile=payload.js"
  )
];

console.log(JSON.stringify(cases, null, 2));
