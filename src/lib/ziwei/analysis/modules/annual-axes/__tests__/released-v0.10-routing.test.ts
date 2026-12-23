import { describe, expect, it } from "vitest";
import { calculate as calculateNamPhai } from "@/lib/ziwei/engine-nam-phai";
import type { BirthInput } from "@/types/chart";
import { ANNUAL_AXIS_DOMAINS } from "../../../contracts/annual-axes";
import { analyzeAnnualAxes } from "../index";
import { analyzeAnnualAxesNamPhaiV12 } from "../v0.12/analyze";

const CASE_1998_2026: BirthInput = {
  solarDate: "1998-10-01",
  birthHour: "Dần",
  gender: "male",
  timezone: "7",
  annualYear: "2026",
  flowBase: "luu-nien",
};

describe("released Annual Axes routing", () => {
  it("routes Nam Phái to V0.12 domain-engine with semantic 0.12.0 metadata", () => {
    const chart = calculateNamPhai(CASE_1998_2026);
    const released = analyzeAnnualAxes(chart, { school: "nam-phai" });
    const directV12 = analyzeAnnualAxesNamPhaiV12(chart, {
      profileId: "CONTROL-LAYERED-BALANCED",
      projectionVariant: "legacy",
      includeControl: false,
    });

    expect(released.versions.engineVersion).toBe("0.12.0");
    expect(released.versions.contractVersion).toBe("0.12.0");
    expect(released.versions.knowledgeVersion).toBe("0.12.0");
    expect(released.releaseStage).toBe("experimental");
    expect(released.calibrated).toBe(false);
    expect(released.annualFocus).not.toBeNull();
    expect(released.capabilities.supportsAnnualFocus).toBe(true);
    expect(released.capabilities.primaryAnnualFocus).toBe("annual-major-fortune");

    for (const domain of ANNUAL_AXIS_DOMAINS) {
      const axis = released.axes[domain];
      expect(axis.engine).toBe("v0.12");
      expect(axis.score).toBe(directV12.axes[domain].finalScore);
      if (axis.engine === "v0.12") {
        expect(axis.v10Trace.profileId).toBe("CONTROL-LAYERED-BALANCED");
        expect(axis.v10Trace.projectionVariant).toBe("legacy");
      }
    }

    expect(directV12.controlScores.career).toBeNull();
  });

  /**
   * V0.11 let a single 1-point star give the natal layer a full ±1. The bound
   * below (|net| <= evidence mass / referenceMass 4) is the property that
   * prevents it; V0.11 breaks it on most charts.
   */
  it("keeps the natal layer within what its evidence mass supports", () => {
    const hours = ["Tý", "Mão", "Ngọ", "Dậu"];
    for (let year = 1950; year < 2000; year += 5) {
      for (const birthHour of hours) {
        for (const gender of ["male", "female"] as const) {
          const chart = calculateNamPhai({
            ...CASE_1998_2026,
            solarDate: `${year}-05-15`,
            birthHour,
            gender,
          });
          const released = analyzeAnnualAxes(chart, { school: "nam-phai" });
          for (const domain of ANNUAL_AXIS_DOMAINS) {
            const axis = released.axes[domain];
            if (axis.engine !== "v0.12") throw new Error("unexpected engine");
            const { signedNet, supportMass, pressureMass } = axis.v10Trace.natal;
            expect(Math.abs(signedNet)).toBeLessThanOrEqual(
              Math.min(1, (supportMass + pressureMass) / 4) + 1e-9,
            );
          }
        }
      }
    }
  });

  it("does not expose V0.8 as the public Nam Phái runtime", () => {
    const chart = calculateNamPhai(CASE_1998_2026);
    const released = analyzeAnnualAxes(chart, { school: "nam-phai" });

    expect(released.versions.engineVersion).not.toBe("0.8.2");
    for (const domain of ANNUAL_AXIS_DOMAINS) {
      expect(released.axes[domain].engine).not.toBe("v0.8");
    }
  });
});
