# ============================================================
# HydroGuide Build Makefile
# Expo + EAS Build targets for Android APK and iOS
# ============================================================

.PHONY: help \
        install \
        android-local ios-local \
        apk-cloud ios-cloud \
        apk-preview apk-production \
        ios-preview ios-production \
        build-all-preview build-all-production \
        submit-android submit-ios \
        clean

# ── Default ─────────────────────────────────────────────────
help:
	@echo ""
	@echo "HydroGuide Build Targets"
	@echo "========================"
	@echo ""
	@echo "  Setup"
	@echo "    install              Install npm dependencies"
	@echo ""
	@echo "  Local builds (requires Android Studio / Xcode)"
	@echo "    android-local        Build and run on Android device/emulator"
	@echo "    ios-local            Build and run on iOS simulator"
	@echo ""
	@echo "  Cloud builds via EAS"
	@echo "    apk-preview          Build APK for internal distribution (EAS preview)"
	@echo "    apk-production       Build AAB for Play Store (EAS production)"
	@echo "    ios-preview          Build IPA for internal distribution (EAS preview)"
	@echo "    ios-production       Build IPA for App Store (EAS production)"
	@echo "    build-all-preview    Build both APK and iOS preview on EAS"
	@echo "    build-all-production Build both Android and iOS production on EAS"
	@echo ""
	@echo "  Store submission"
	@echo "    submit-android       Submit latest Android build to Play Store"
	@echo "    submit-ios           Submit latest iOS build to App Store"
	@echo ""
	@echo "  Utilities"
	@echo "    clean                Remove local build artefacts"
	@echo ""

# ── Setup ───────────────────────────────────────────────────
install:
	npm install

# ── Local builds ────────────────────────────────────────────
# Compiles and launches on a connected device or emulator/simulator.
# Requires a full native toolchain (Android Studio / Xcode).

android-local:
	npx expo run:android

ios-local:
	npx expo run:ios

# ── Cloud builds (EAS) ──────────────────────────────────────
# Builds are queued on Expo's build servers.
# Project ID: 06e9f6fb-e635-4c91-8509-eaf2cc21af7a (see eas.json / app.json)

# Android APK — internal / preview profile (buildType: apk)
apk-preview:
	eas build --platform android --profile preview

# Android AAB — production profile (auto-increments version)
apk-production:
	eas build --platform android --profile production

# iOS IPA — internal / preview profile
ios-preview:
	eas build --platform ios --profile preview

# iOS IPA — production profile (auto-increments version)
ios-production:
	eas build --platform ios --profile production

# Build both platforms at once
build-all-preview:
	eas build --platform all --profile preview

build-all-production:
	eas build --platform all --profile production

# ── Store submission ─────────────────────────────────────────
submit-android:
	eas submit --platform android --profile production --latest

submit-ios:
	eas submit --platform ios --profile production --latest

# ── Utilities ───────────────────────────────────────────────
clean:
	rm -rf android/build ios/build .expo
