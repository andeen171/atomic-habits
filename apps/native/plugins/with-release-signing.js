/**
 * Signs the release APK with the project's own key when CI provides one.
 *
 * Expo's generated `android/app/build.gradle` signs release builds with the
 * public debug keystore, which anyone can use to sign an "update" of the app.
 * This plugin adds a `release` signing config that reads the keystore from
 * environment variables at build time:
 *
 *   ANDROID_KEYSTORE_PATH      absolute path to the .jks / .keystore file
 *   ANDROID_KEYSTORE_PASSWORD  store password
 *   ANDROID_KEY_ALIAS          key alias
 *   ANDROID_KEY_PASSWORD       key password
 *
 * Without ANDROID_KEYSTORE_PATH the release build keeps the debug key, so
 * local builds and forks still work. No secret is ever written to the file.
 */
const { withAppBuildGradle } = require("expo/config-plugins");

const MARKER = "// atomic: release signing";

const RELEASE_SIGNING = `
        ${MARKER}
        release {
            def releaseStore = System.getenv("ANDROID_KEYSTORE_PATH")
            if (releaseStore) {
                storeFile file(releaseStore)
                storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
                keyAlias System.getenv("ANDROID_KEY_ALIAS")
                keyPassword System.getenv("ANDROID_KEY_PASSWORD")
            }
        }`;

function addReleaseSigning(gradle) {
	if (gradle.includes(MARKER)) return gradle;
	const withConfig = gradle.replace(
		/signingConfigs \{\n/,
		(match) => `${match}${RELEASE_SIGNING.slice(1)}\n`,
	);
	const releaseType =
		/(buildTypes \{[\s\S]*?release \{[\s\S]*?)signingConfig signingConfigs\.debug/;
	if (withConfig === gradle || !releaseType.test(withConfig)) {
		throw new Error(
			"with-release-signing: android/app/build.gradle no longer has the expected signing blocks",
		);
	}
	return withConfig.replace(
		releaseType,
		'$1signingConfig System.getenv("ANDROID_KEYSTORE_PATH") ? signingConfigs.release : signingConfigs.debug',
	);
}

module.exports = function withReleaseSigning(config) {
	return withAppBuildGradle(config, (mod) => {
		if (mod.modResults.language !== "groovy") {
			throw new Error("with-release-signing: expected a Groovy build.gradle");
		}
		mod.modResults.contents = addReleaseSigning(mod.modResults.contents);
		return mod;
	});
};

module.exports.addReleaseSigning = addReleaseSigning;
