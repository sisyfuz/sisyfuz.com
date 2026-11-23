// test/sanitize.test.js
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { sanitizeUrlParam } from "../src/utils/sanitize.js";

describe("Sanitization Suite", () => {
    describe("sanitizeUrlParam", () => {
        test("strips script protocols", () => {
            assert.equal(sanitizeUrlParam("javascript:alert(1)"), "alert(1)");
            assert.equal(sanitizeUrlParam("JAVASCRIPT:alert(1)"), "alert(1)");
            assert.equal(sanitizeUrlParam("data:text/html,<script>"), "text/html,");
            assert.equal(sanitizeUrlParam("vbscript:msgbox(1)"), "msgbox(1)");
        });

        test("strips nested and obfuscated script protocols", () => {
            assert.equal(sanitizeUrlParam("javajavascript:script:alert(1)"), "alert(1)");
            assert.equal(sanitizeUrlParam("java\u200Bscript:alert(1)"), "alert(1)");
            assert.equal(sanitizeUrlParam("javascript  :alert(1)"), "alert(1)");
        });

        test("strips HTML tags and script injections", () => {
            assert.equal(sanitizeUrlParam("<script>alert(1)</script>"), "alert(1)");
            assert.equal(sanitizeUrlParam("<img src=x onerror=alert(1)>"), "");
            assert.equal(sanitizeUrlParam("prefix<script>alert(1)</script>suffix"), "prefixalert(1)suffix");
            assert.equal(sanitizeUrlParam("<<script>script>alert(1)<</script>/script>"), "alert(1)");
        });

        test("decodes and strips percent-encoded injection sequences", () => {
            assert.equal(sanitizeUrlParam("%3Cscript%3Ealert(1)%3C%2Fscript%3E"), "alert(1)");
            assert.equal(sanitizeUrlParam("%6a%61%76%61%73%63%72%69%70%74:alert(1)"), "alert(1)");
            assert.equal(sanitizeUrlParam("%253Cscript%253Ealert(1)%253C%252Fscript%253E"), "alert(1)");
        });

        test("removes leading #, ?, or / route indicators", () => {
            assert.equal(sanitizeUrlParam("#project-alpha"), "project-alpha");
            assert.equal(sanitizeUrlParam("?query=work"), "query=work");
            assert.equal(sanitizeUrlParam("#/work-item"), "work-item");
        });

        test("strips dangerous injection characters", () => {
            assert.equal(sanitizeUrlParam("test;rm -rf /"), "testrm -rf /");
            assert.equal(sanitizeUrlParam("test`echo hi`"), "testecho hi");
            assert.equal(sanitizeUrlParam("test' OR 1=1--"), "test OR 1=1--");
        });

        test("preserves legitimate slugs and parameters", () => {
            assert.equal(sanitizeUrlParam("interdimensional-theater-2024"), "interdimensional-theater-2024");
            assert.equal(sanitizeUrlParam("work_item_01"), "work_item_01");
        });

        test("clamps excessive length", () => {
            const longString = "a".repeat(200);
            assert.equal(sanitizeUrlParam(longString).length, 100);
        });

        test("handles non-string inputs gracefully", () => {
            assert.equal(sanitizeUrlParam(null), "");
            assert.equal(sanitizeUrlParam(undefined), "");
            assert.equal(sanitizeUrlParam(12345), "");
        });
    });
});
