import {
  Before,
  After,
  AfterStep,
  ITestCaseHookParameter,
  ITestStepHookParameter,
  Status,
} from "@cucumber/cucumber";

import fs from "fs";
import path from "path";
import { CustomWorld } from "./world";

const resultsDir = path.join(process.cwd(), "allure-results");
const videoDir = path.join(process.cwd(), "videos");

// Buat folder jika belum ada
if (!fs.existsSync(resultsDir)) fs.mkdirSync(resultsDir);
if (!fs.existsSync(videoDir)) fs.mkdirSync(videoDir);

let currentTestName = "";
let currentSteps: any[] = [];
let videoPath = "";

// ===========================================================
// ✅ BEFORE — mulai video + reset steps
// ===========================================================
Before(async function (this: CustomWorld, scenario: ITestCaseHookParameter) {
  const featureName = scenario.gherkinDocument?.feature?.name || "Unknown Feature";
  const scenarioName = scenario.pickle.name;

  currentTestName = `${featureName}: ${scenarioName}`;
  currentSteps = [];

  const safeName = currentTestName.replace(/[^a-z0-9]/gi, "_");

  // Buat context rekam video
  this.context = await this.browser.newContext({
    recordVideo: {
      dir: videoDir,
      size: { width: 1280, height: 720 },
    },
  });

  this.page = await this.context.newPage();

  console.log(`🎬 Recording started for: ${currentTestName}`);
});

// ===========================================================
// ✅ AFTER STEP — catat soft error & screenshot jika ada
// ===========================================================
AfterStep(async function (this: CustomWorld, step: ITestStepHookParameter) {
  const stepName = step.pickleStep?.text || "Unknown Step";

  const softErrors = this.softErrors || [];

  const stepData: any = {
    name: stepName,
    status: softErrors.length > 0 ? "failed" : "passed",
    start: Date.now(),
    stop: Date.now() + 5,
    attachments: [],
  };

  if (softErrors.length > 0) {
    const screenshot = await this.page.screenshot();
    const fileName = `screenshot_${Date.now()}.png`;
    fs.writeFileSync(path.join(resultsDir, fileName), screenshot);

    stepData.attachments.push({
      name: "SoftFail Screenshot",
      type: "image/png",
      source: fileName,
    });

    const textFile = `softfail_${Date.now()}.txt`;
    fs.writeFileSync(
      path.join(resultsDir, textFile),
      softErrors.join("\n")
    );
    stepData.attachments.push({
      name: "SoftFail Log",
      type: "text/plain",
      source: textFile,
    });
  }

  currentSteps.push(stepData);
  this.softErrors = [];
});


// ===========================================================
// ✅ AFTER SCENARIO — simpan video & buat JSON allure
// ===========================================================
After(async function (this: CustomWorld, scenario: ITestCaseHookParameter) {
  if (!currentTestName) return;

  // simpan video
  const videoFile = currentTestName.replace(/[^a-z0-9]/gi, "_") + ".webm";
  const video = await this.page.video()?.path();

  await this.context.close();

  if (video) {
    fs.copyFileSync(video, path.join(resultsDir, videoFile));
  }

  // buat file hasil test JSON
  const allureResult = {
    uuid: `${Date.now()}-${Math.random().toString(36).substring(2)}`,
    name: currentTestName,
    status: scenario.result?.status === Status.FAILED ? "failed" : "passed",
    stage: "finished",
    steps: currentSteps,
    attachments: [
      {
        name: "Video",
        type: "video/webm",
        source: videoFile,
      },
    ],
    labels: [
      { name: "feature", value: scenario.gherkinDocument?.feature?.name },
      { name: "framework", value: "cucumber" },
    ],
  };

  const fileName =
    Date.now() +
    "-" +
    Math.random().toString(36).substring(2) +
    "-result.json";

  fs.writeFileSync(
    path.join(resultsDir, fileName),
    JSON.stringify(allureResult, null, 2)
  );

  console.log(`✅ Scenario Finished: ${currentTestName}`);
});

