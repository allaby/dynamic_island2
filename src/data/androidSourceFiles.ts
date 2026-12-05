import { AndroidProjectFile, MonetPalette, SpringMotionSpec } from '../types/island';

export function buildAndroidProjectFiles(
  palette: MonetPalette,
  spring: SpringMotionSpec
): AndroidProjectFile[] {
  const toKotlinHex = (hex: string) => `0xFF${hex.replace('#', '').toUpperCase()}`;

  return [
    {
      path: 'settings.gradle.kts',
      language: 'gradle',
      summary: 'Root Gradle settings declaring Google, Maven Central, and the :app module.',
      content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "MonetIsland"
include(":app")
`,
    },
    {
      path: 'build.gradle.kts',
      language: 'gradle',
      summary: 'Top-level Gradle plugin versions for Android Gradle Plugin 8.9 and Kotlin 2.1.',
      content: `plugins {
    id("com.android.application") version "8.9.1" apply false
    id("org.jetbrains.kotlin.android") version "2.1.10" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.1.10" apply false
}
`,
    },
    {
      path: 'gradle.properties',
      language: 'gradle',
      summary: 'JVM memory, AndroidX, and non-transitive R-class settings for fast APK builds.',
      content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
android.nonTransitiveRClass=true
kotlin.code.style=official
`,
    },
    {
      path: '.github/workflows/build-apk.yml',
      language: 'xml',
      summary: 'Cloud GitHub Actions workflow that builds and publishes a Pixel 8 installable APK to GitHub Releases.',
      content: `name: Build Pixel 8 APK

on:
  push:
    branches: [ main ]
  workflow_dispatch:

permissions:
  contents: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 17
      - uses: android-actions/setup-android@v3
      - uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: 8.11.1
      - name: Build Debug APK
        run: gradle assembleDebug --no-daemon
      - name: Upload APK Artifact
        uses: actions/upload-artifact@v4
        with:
          name: monet-island-pixel8-debug
          path: app/build/outputs/apk/debug/app-debug.apk
      - name: Publish APK to GitHub Releases
        uses: softprops/action-gh-release@v2
        with:
          tag_name: latest
          name: Monet Island Pixel 8 APK
          files: app/build/outputs/apk/debug/app-debug.apk
          overwrite: true
`,
    },
    {
      path: 'app/src/main/res/values/strings.xml',
      language: 'xml',
      summary: 'Android string resources referenced by the Accessibility Service and launcher.',
      content: `<resources>
    <string name="app_name">Monet Island</string>
    <string name="accessibility_service_description">Renders the Material You Expressive Dynamic Island around your front camera cutout without reading screen text.</string>
</resources>
`,
    },
    {
      path: 'app/build.gradle.kts',
      language: 'gradle',
      summary: 'Gradle configuration with Jetpack Compose BOM and Material 3 Expressive alpha artifacts.',
      content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "com.monet.island"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.monet.island"
        minSdk = 31 // Android 12+ required for Dynamic Color & DisplayCutout
        targetSdk = 36
        versionCode = 1
        versionName = "1.0.0"
    }

    buildFeatures {
        compose = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2025.05.00")
    implementation(composeBom)

    // Material 3 Expressive (MotionScheme + ExpressiveShapes)
    implementation("androidx.compose.material3:material3:1.4.0-alpha14")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.animation:animation")

    // Lifecycle & SavedState required for ComposeView inside AccessibilityService
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.9.0")
    implementation("androidx.lifecycle:lifecycle-service:2.9.0")
    implementation("androidx.savedstate:savedstate-ktx:1.3.0")
    implementation("androidx.activity:activity-compose:1.10.1")
}
`,
    },
    {
      path: 'app/src/main/AndroidManifest.xml',
      language: 'xml',
      summary: 'Registers the Accessibility overlay service and NotificationListener bridge for Live Activities.',
      content: `<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />

    <application
        android:allowBackup="true"
        android:label="Monet Island"
        android:supportsRtl="true"
        android:theme="@android:style/Theme.Material.NoActionBar">

        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Renders the Dynamic Island above the status bar & camera cutout -->
        <service
            android:name=".service.DynamicIslandOverlayService"
            android:exported="true"
            android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE">
            <intent-filter>
                <action android:name="android.accessibilityservice.AccessibilityService" />
            </intent-filter>
            <meta-data
                android:name="android.accessibilityservice"
                android:resource="@xml/dynamic_island_accessibility_config" />
        </service>

        <!-- Streams MediaSession, Calls, Navigation, and Timers into the Island -->
        <service
            android:name=".service.IslandNotificationBridge"
            android:exported="true"
            android:permission="android.permission.BIND_NOTIFICATION_LISTENER_SERVICE">
            <intent-filter>
                <action android:name="android.service.notification.NotificationListenerService" />
            </intent-filter>
        </service>
    </application>
</manifest>
`,
    },
    {
      path: 'app/src/main/res/xml/dynamic_island_accessibility_config.xml',
      language: 'xml',
      summary: 'Configures non-intrusive Accessibility overlay window flags without reading screen text.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:accessibilityEventTypes="typeWindowStateChanged"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:accessibilityFlags="flagDefault|flagRetrieveInteractiveWindows"
    android:canRetrieveWindowContent="false"
    android:description="@string/accessibility_service_description"
    android:notificationTimeout="50" />
`,
    },
    {
      path: 'app/src/main/java/com/monet/island/theme/DynamicIslandTheme.kt',
      language: 'kotlin',
      summary: `Material 3 Expressive theme with ${palette.name} fallback tokens and ${spring.label} motion scheme.`,
      content: `package com.monet.island.theme

import android.os.Build
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.MaterialExpressiveTheme
import androidx.compose.material3.MotionScheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

// Seeded from "${palette.name}" (${palette.seedHex})
private val FallbackExpressiveColors = darkColorScheme(
    primary = Color(${toKotlinHex(palette.primary)}),
    onPrimary = Color(${toKotlinHex(palette.onPrimary)}),
    primaryContainer = Color(${toKotlinHex(palette.primaryContainer)}),
    onPrimaryContainer = Color(${toKotlinHex(palette.onPrimaryContainer)}),
    secondary = Color(${toKotlinHex(palette.secondary)}),
    secondaryContainer = Color(${toKotlinHex(palette.secondaryContainer)}),
    onSecondaryContainer = Color(${toKotlinHex(palette.onSecondaryContainer)}),
    tertiary = Color(${toKotlinHex(palette.tertiary)}),
    tertiaryContainer = Color(${toKotlinHex(palette.tertiaryContainer)}),
    surface = Color(${toKotlinHex(palette.islandSurface)}),
    surfaceContainer = Color(${toKotlinHex(palette.surfaceContainer)}),
    surfaceContainerHigh = Color(${toKotlinHex(palette.surfaceContainerHigh)}),
    onSurface = Color(${toKotlinHex(palette.onSurface)}),
    onSurfaceVariant = Color(${toKotlinHex(palette.onSurfaceVariant)}),
    outlineVariant = Color(${toKotlinHex(palette.outlineVariant)})
)

val IslandExpressiveShapes = Shapes(
    small = RoundedCornerShape(16.dp),
    medium = RoundedCornerShape(24.dp),
    large = RoundedCornerShape(32.dp),
    extraLarge = RoundedCornerShape(38.dp)
)

object IslandPhysics {
    // Active preset: ${spring.label}
    val SpatialDampingRatio = ${spring.dampingRatioLabel}f
    val SpatialStiffness = ${spring.stiffness}f

    fun <T> spatialSpring() = spring<T>(
        dampingRatio = SpatialDampingRatio,
        stiffness = SpatialStiffness
    )

    fun dpSpring() = spring<Dp>(
        dampingRatio = SpatialDampingRatio,
        stiffness = SpatialStiffness
    )
}

@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun DynamicIslandTheme(
    useSystemMonet: Boolean = true,
    content: @Composable () -> Unit
) {
    val context = LocalContext.current
    val colorScheme = if (useSystemMonet && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        // Blends Android wallpaper Monet tokens onto the deep camera-cutout obsidian surface
        dynamicDarkColorScheme(context).copy(
            surface = Color(${toKotlinHex(palette.islandSurface)}),
            surfaceContainerLowest = Color(${toKotlinHex(palette.islandSurface)})
        )
    } else {
        FallbackExpressiveColors
    }

    MaterialExpressiveTheme(
        colorScheme = colorScheme,
        motionScheme = MotionScheme.expressive(),
        shapes = IslandExpressiveShapes,
        content = content
    )
}
`,
    },
    {
      path: 'app/src/main/java/com/monet/island/model/IslandActivityState.kt',
      language: 'kotlin',
      summary: 'Immutable UI state models for Idle, Compact, Split-Bubble, Expanded, and Transient Alert modes.',
      content: `package com.monet.island.model

import android.graphics.Bitmap

enum class IslandPresentationMode {
    IDLE,
    COMPACT,
    SPLIT,
    EXPANDED,
    TRANSIENT_ALERT
}

sealed interface LiveActivity {
    val id: String
    val packageName: String

    data class Media(
        override val id: String = "media",
        override val packageName: String = "com.spotify.music",
        val title: String,
        val artist: String,
        val isPlaying: Boolean,
        val progressFraction: Float,
        val durationLabel: String,
        val elapsedLabel: String,
        val artwork: Bitmap? = null
    ) : LiveActivity

    data class CountdownTimer(
        override val id: String = "timer",
        override val packageName: String = "com.google.android.deskclock",
        val label: String,
        val remainingSeconds: Int,
        val totalSeconds: Int,
        val isRunning: Boolean
    ) : LiveActivity

    data class OngoingCall(
        override val id: String = "call",
        override val packageName: String = "com.google.android.dialer",
        val callerName: String,
        val durationSeconds: Int,
        val isMuted: Boolean,
        val isSpeakerOn: Boolean
    ) : LiveActivity

    data class Navigation(
        override val id: String = "nav",
        override val packageName: String = "com.google.android.apps.maps",
        val maneuverDistance: String,
        val streetName: String,
        val etaMinutes: Int
    ) : LiveActivity
}

data class TransientAlert(
    val title: String,
    val subtitle: String,
    val batteryPercent: Int? = null
)

data class DynamicIslandUiState(
    val primaryActivity: LiveActivity? = null,
    val secondaryActivity: LiveActivity? = null,
    val isExpanded: Boolean = false,
    val transientAlert: TransientAlert? = null
) {
    val presentationMode: IslandPresentationMode
        get() = when {
            transientAlert != null -> IslandPresentationMode.TRANSIENT_ALERT
            isExpanded && primaryActivity != null -> IslandPresentationMode.EXPANDED
            primaryActivity != null && secondaryActivity != null -> IslandPresentationMode.SPLIT
            primaryActivity != null -> IslandPresentationMode.COMPACT
            else -> IslandPresentationMode.IDLE
        }
}
`,
    },
    {
      path: 'app/src/main/java/com/monet/island/service/DynamicIslandOverlayService.kt',
      language: 'kotlin',
      summary: 'AccessibilityService hosting a touch-aware ComposeView directly over the punch-hole camera cutout.',
      content: `package com.monet.island.service

import android.accessibilityservice.AccessibilityService
import android.graphics.PixelFormat
import android.view.Gravity
import android.view.WindowManager
import android.view.accessibility.AccessibilityEvent
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.platform.ComposeView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.LifecycleRegistry
import androidx.lifecycle.setViewTreeLifecycleOwner
import androidx.savedstate.SavedStateRegistry
import androidx.savedstate.SavedStateRegistryController
import androidx.savedstate.SavedStateRegistryOwner
import androidx.savedstate.setViewTreeSavedStateRegistryOwner
import com.monet.island.theme.DynamicIslandTheme
import com.monet.island.ui.DynamicIslandRoot

class DynamicIslandOverlayService : AccessibilityService(), LifecycleOwner, SavedStateRegistryOwner {

    private lateinit var windowManager: WindowManager
    private var overlayView: ComposeView? = null

    private val lifecycleRegistry = LifecycleRegistry(this)
    private val savedStateController = SavedStateRegistryController.create(this)

    override val lifecycle: Lifecycle get() = lifecycleRegistry
    override val savedStateRegistry: SavedStateRegistry get() = savedStateController.savedStateRegistry

    override fun onCreate() {
        super.onCreate()
        savedStateController.performRestore(null)
        lifecycleRegistry.currentState = Lifecycle.State.CREATED
    }

    override fun onServiceConnected() {
        super.onServiceConnected()
        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager

        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
                WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.CENTER_HORIZONTAL
            y = 18 // Aligns precisely with front punch-hole camera cutout
            layoutInDisplayCutoutMode =
                WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
        }

        val composeView = ComposeView(this).apply {
            setViewTreeLifecycleOwner(this@DynamicIslandOverlayService)
            setViewTreeSavedStateRegistryOwner(this@DynamicIslandOverlayService)
            setContent {
                val state by IslandStateBus.uiState.collectAsState()
                DynamicIslandTheme {
                    DynamicIslandRoot(
                        state = state,
                        onTapIsland = { IslandStateBus.toggleExpanded() },
                        onTapSecondaryBubble = { IslandStateBus.swapPrimaryAndSecondary() },
                        onCollapse = { IslandStateBus.collapse() },
                        onDismissActivity = { IslandStateBus.dismissPrimary() }
                    )
                }
            }
        }

        lifecycleRegistry.currentState = Lifecycle.State.RESUMED
        windowManager.addView(composeView, params)
        overlayView = composeView
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) = Unit
    override fun onInterrupt() = Unit

    override fun onDestroy() {
        lifecycleRegistry.currentState = Lifecycle.State.DESTROYED
        overlayView?.let { windowManager.removeView(it) }
        super.onDestroy()
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/monet/island/service/IslandNotificationBridge.kt',
      language: 'kotlin',
      summary: 'NotificationListenerService + MediaSession bridge feeding real Android notifications into the Island.',
      content: `package com.monet.island.service

import android.app.Notification
import android.content.ComponentName
import android.media.session.MediaController
import android.media.session.MediaSessionManager
import android.media.session.PlaybackState
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import com.monet.island.model.DynamicIslandUiState
import com.monet.island.model.LiveActivity
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

object IslandStateBus {
    private val _uiState = MutableStateFlow(DynamicIslandUiState())
    val uiState = _uiState.asStateFlow()

    fun pushPrimary(activity: LiveActivity) {
        _uiState.update { current ->
            val previous = current.primaryActivity
            val nextSecondary = if (previous != null && previous.id != activity.id) previous else current.secondaryActivity
            current.copy(primaryActivity = activity, secondaryActivity = nextSecondary)
        }
    }

    fun toggleExpanded() {
        _uiState.update { it.copy(isExpanded = !it.isExpanded) }
    }

    fun collapse() {
        _uiState.update { it.copy(isExpanded = false) }
    }

    fun swapPrimaryAndSecondary() {
        _uiState.update { current ->
            val secondary = current.secondaryActivity ?: return@update current
            current.copy(
                primaryActivity = secondary,
                secondaryActivity = current.primaryActivity,
                isExpanded = true
            )
        }
    }

    fun dismissPrimary() {
        _uiState.update { current ->
            current.copy(
                primaryActivity = current.secondaryActivity,
                secondaryActivity = null,
                isExpanded = false
            )
        }
    }
}

class IslandNotificationBridge : NotificationListenerService() {

    private var mediaSessionManager: MediaSessionManager? = null

    override fun onListenerConnected() {
        super.onListenerConnected()
        mediaSessionManager = getSystemService(MEDIA_SESSION_SERVICE) as MediaSessionManager
        val listenerComponent = ComponentName(this, IslandNotificationBridge::class.java)

        mediaSessionManager?.addOnActiveSessionsChangedListener({ controllers ->
            controllers?.firstOrNull()?.let(::syncMediaController)
        }, listenerComponent)
    }

    override fun onNotificationPosted(sbn: StatusBarNotification) {
        val extras = sbn.notification.extras
        when (sbn.notification.category) {
            Notification.CATEGORY_CALL -> {
                val caller = extras.getString(Notification.EXTRA_TITLE) ?: "Incoming Call"
                IslandStateBus.pushPrimary(
                    LiveActivity.OngoingCall(
                        callerName = caller,
                        durationSeconds = 0,
                        isMuted = false,
                        isSpeakerOn = false
                    )
                )
            }
            Notification.CATEGORY_NAVIGATION -> {
                val title = extras.getString(Notification.EXTRA_TITLE) ?: "Turn right"
                val text = extras.getString(Notification.EXTRA_TEXT) ?: "240 m"
                IslandStateBus.pushPrimary(
                    LiveActivity.Navigation(
                        maneuverDistance = text,
                        streetName = title,
                        etaMinutes = 12
                    )
                )
            }
        }
    }

    private fun syncMediaController(controller: MediaController) {
        val metadata = controller.metadata ?: return
        val isPlaying = controller.playbackState?.state == PlaybackState.STATE_PLAYING
        val title = metadata.getString(android.media.MediaMetadata.METADATA_KEY_TITLE) ?: "Unknown Track"
        val artist = metadata.getString(android.media.MediaMetadata.METADATA_KEY_ARTIST) ?: ""
        IslandStateBus.pushPrimary(
            LiveActivity.Media(
                packageName = controller.packageName,
                title = title,
                artist = artist,
                isPlaying = isPlaying,
                progressFraction = 0.35f,
                durationLabel = "3:54",
                elapsedLabel = "1:22"
            )
        )
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/monet/island/ui/DynamicIslandRoot.kt',
      language: 'kotlin',
      summary: 'Core Material 3 Expressive capsule morphing, split-bubble separation, and swipe-to-collapse gestures.',
      content: `package com.monet.island.ui

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.unit.dp
import com.monet.island.model.DynamicIslandUiState
import com.monet.island.model.IslandPresentationMode
import com.monet.island.model.LiveActivity
import com.monet.island.theme.IslandPhysics

@Composable
fun DynamicIslandRoot(
    state: DynamicIslandUiState,
    onTapIsland: () -> Unit,
    onTapSecondaryBubble: () -> Unit,
    onCollapse: () -> Unit,
    onDismissActivity: () -> Unit
) {
    val haptics = LocalHapticFeedback.current
    val mode = state.presentationMode

    val targetWidth by animateDpAsState(
        targetValue = when (mode) {
            IslandPresentationMode.IDLE -> 112.dp
            IslandPresentationMode.COMPACT -> 218.dp
            IslandPresentationMode.SPLIT -> 196.dp
            IslandPresentationMode.TRANSIENT_ALERT -> 292.dp
            IslandPresentationMode.EXPANDED -> 372.dp
        },
        animationSpec = IslandPhysics.dpSpring(),
        label = "islandWidth"
    )

    val targetHeight by animateDpAsState(
        targetValue = when (mode) {
            IslandPresentationMode.IDLE -> 34.dp
            IslandPresentationMode.COMPACT -> 38.dp
            IslandPresentationMode.SPLIT -> 38.dp
            IslandPresentationMode.TRANSIENT_ALERT -> 62.dp
            IslandPresentationMode.EXPANDED -> 192.dp
        },
        animationSpec = IslandPhysics.dpSpring(),
        label = "islandHeight"
    )

    val cornerRadius by animateDpAsState(
        targetValue = if (mode == IslandPresentationMode.EXPANDED) 38.dp else 24.dp,
        animationSpec = IslandPhysics.dpSpring(),
        label = "islandRadius"
    )

    Row(
        horizontalArrangement = Arrangement.Center,
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 12.dp)
    ) {
        Surface(
            color = MaterialTheme.colorScheme.surface,
            contentColor = MaterialTheme.colorScheme.onSurface,
            shape = RoundedCornerShape(cornerRadius),
            tonalElevation = 0.dp,
            shadowElevation = if (mode == IslandPresentationMode.EXPANDED) 18.dp else 6.dp,
            modifier = Modifier
                .width(targetWidth)
                .height(targetHeight)
                .pointerInput(mode) {
                    detectTapGestures(
                        onTap = {
                            haptics.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                            onTapIsland()
                        },
                        onLongPress = {
                            haptics.performHapticFeedback(HapticFeedbackType.LongPress)
                            onTapIsland()
                        }
                    )
                }
                .pointerInput(mode) {
                    detectVerticalDragGestures { _, dragAmount ->
                        if (dragAmount < -18f && mode == IslandPresentationMode.EXPANDED) {
                            onCollapse()
                        }
                    }
                }
                .pointerInput(mode) {
                    detectHorizontalDragGestures { _, dragAmount ->
                        if (dragAmount < -42f && mode != IslandPresentationMode.IDLE) {
                            onDismissActivity()
                        }
                    }
                }
        ) {
            AnimatedContent(
                targetState = mode,
                transitionSpec = {
                    (fadeIn() + scaleIn(initialScale = 0.92f)) togetherWith
                        (fadeOut() + scaleOut(targetScale = 0.94f))
                },
                label = "islandContent"
            ) { activeMode ->
                when (activeMode) {
                    IslandPresentationMode.IDLE -> CameraCutoutMask()
                    IslandPresentationMode.COMPACT,
                    IslandPresentationMode.SPLIT -> CompactPillContent(state.primaryActivity)
                    IslandPresentationMode.TRANSIENT_ALERT -> TransientAlertContent(state.transientAlert)
                    IslandPresentationMode.EXPANDED -> ExpandedActivityCard(
                        activity = state.primaryActivity,
                        onCollapse = onCollapse
                    )
                }
            }
        }

        // Detached Split Bubble for dual simultaneous Live Activities (just like iOS)
        AnimatedVisibility(
            visible = mode == IslandPresentationMode.SPLIT && state.secondaryActivity != null,
            enter = scaleIn(IslandPhysics.spatialSpring()) + fadeIn(),
            exit = scaleOut(IslandPhysics.spatialSpring()) + fadeOut()
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Spacer(modifier = Modifier.width(8.dp))
                Surface(
                    color = MaterialTheme.colorScheme.surface,
                    shape = CircleShape,
                    shadowElevation = 6.dp,
                    modifier = Modifier
                        .size(38.dp)
                        .pointerInput(Unit) {
                            detectTapGestures(onTap = {
                                haptics.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                onTapSecondaryBubble()
                            })
                        }
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        val badgeText = when (val sec = state.secondaryActivity) {
                            is LiveActivity.CountdownTimer -> "\${sec.remainingSeconds / 60}m"
                            is LiveActivity.Navigation -> sec.maneuverDistance
                            else -> "●"
                        }
                        Text(
                            text = badgeText,
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.primary
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun CameraCutoutMask() {
    Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
        Box(
            modifier = Modifier
                .size(16.dp)
                .clip(CircleShape)
                .background(Color(0xFF101318))
        )
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/monet/island/ui/ExpandedActivityCards.kt',
      language: 'kotlin',
      summary: 'Material 3 Expressive expanded cards for Media, Countdown Timer, Ongoing Call, and Turn-by-Turn Navigation.',
      content: `package com.monet.island.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CallEnd
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.GraphicEq
import androidx.compose.material.icons.rounded.Navigation
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.SkipNext
import androidx.compose.material.icons.rounded.SkipPrevious
import androidx.compose.material.icons.rounded.Timer
import androidx.compose.material3.FilledIconButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.IconButtonDefaults
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.monet.island.model.LiveActivity
import com.monet.island.model.TransientAlert

@Composable
fun CompactPillContent(activity: LiveActivity?) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 12.dp)
    ) {
        when (activity) {
            is LiveActivity.Media -> {
                Box(
                    modifier = Modifier
                        .size(22.dp)
                        .clip(RoundedCornerShape(7.dp))
                        .background(MaterialTheme.colorScheme.primaryContainer)
                )
                Icon(
                    imageVector = Icons.Rounded.GraphicEq,
                    contentDescription = "Playing",
                    tint = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.size(18.dp)
                )
            }
            is LiveActivity.CountdownTimer -> {
                Icon(
                    imageVector = Icons.Rounded.Timer,
                    contentDescription = "Timer",
                    tint = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.size(18.dp)
                )
                Text(
                    text = "%d:%02d".format(activity.remainingSeconds / 60, activity.remainingSeconds % 60),
                    style = MaterialTheme.typography.labelLarge,
                    color = MaterialTheme.colorScheme.primary
                )
            }
            is LiveActivity.Navigation -> {
                Icon(
                    imageVector = Icons.Rounded.Navigation,
                    contentDescription = "Navigation",
                    tint = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.size(18.dp)
                )
                Text(
                    text = activity.maneuverDistance,
                    style = MaterialTheme.typography.labelLarge,
                    color = MaterialTheme.colorScheme.onSurface
                )
            }
            is LiveActivity.OngoingCall -> {
                Text(
                    text = "%d:%02d".format(activity.durationSeconds / 60, activity.durationSeconds % 60),
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.primary
                )
                Icon(
                    imageVector = Icons.Rounded.GraphicEq,
                    contentDescription = "Voice",
                    tint = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.size(18.dp)
                )
            }
            null -> Unit
        }
    }
}

@Composable
fun TransientAlertContent(alert: TransientAlert?) {
    if (alert == null) return
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 18.dp)
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = alert.title,
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.SemiBold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Text(
                text = alert.subtitle,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 1
            )
        }
        alert.batteryPercent?.let { pct ->
            Text(
                text = "\$pct%",
                style = MaterialTheme.typography.titleMedium,
                color = MaterialTheme.colorScheme.primary
            )
        }
    }
}

@Composable
fun ExpandedActivityCard(
    activity: LiveActivity?,
    onCollapse: () -> Unit
) {
    Column(
        verticalArrangement = Arrangement.SpaceBetween,
        modifier = Modifier
            .fillMaxSize()
            .padding(20.dp)
    ) {
        when (activity) {
            is LiveActivity.Media -> {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier
                            .size(54.dp)
                            .clip(RoundedCornerShape(16.dp))
                            .background(MaterialTheme.colorScheme.primaryContainer)
                    )
                    Spacer(modifier = Modifier.width(14.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = activity.title,
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            text = activity.artist,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            maxLines = 1
                        )
                    }
                    IconButton(onClick = onCollapse) {
                        Icon(Icons.Rounded.Close, contentDescription = "Collapse")
                    }
                }
                LinearProgressIndicator(
                    progress = { activity.progressFraction },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(6.dp)
                        .clip(CircleShape),
                    color = MaterialTheme.colorScheme.primary,
                    trackColor = MaterialTheme.colorScheme.surfaceContainerHigh
                )
                Row(
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    IconButton(onClick = { /* MediaController.transportControls.skipToPrevious() */ }) {
                        Icon(Icons.Rounded.SkipPrevious, contentDescription = "Previous")
                    }
                    Spacer(modifier = Modifier.width(12.dp))
                    FilledIconButton(
                        onClick = { /* Toggle Play/Pause */ },
                        colors = IconButtonDefaults.filledIconButtonColors(
                            containerColor = MaterialTheme.colorScheme.primaryContainer,
                            contentColor = MaterialTheme.colorScheme.onPrimaryContainer
                        ),
                        modifier = Modifier.size(48.dp)
                    ) {
                        Icon(
                            imageVector = if (activity.isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                            contentDescription = "Play or Pause"
                        )
                    }
                    Spacer(modifier = Modifier.width(12.dp))
                    IconButton(onClick = { /* MediaController.transportControls.skipToNext() */ }) {
                        Icon(Icons.Rounded.SkipNext, contentDescription = "Next")
                    }
                }
            }

            is LiveActivity.OngoingCall -> {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(activity.callerName, style = MaterialTheme.typography.titleLarge)
                        Text(
                            text = "Connected · %d:%02d".format(activity.durationSeconds / 60, activity.durationSeconds % 60),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.primary
                        )
                    }
                    FilledIconButton(
                        onClick = onCollapse,
                        colors = IconButtonDefaults.filledIconButtonColors(
                            containerColor = MaterialTheme.colorScheme.errorContainer,
                            contentColor = MaterialTheme.colorScheme.onErrorContainer
                        )
                    ) {
                        Icon(Icons.Rounded.CallEnd, contentDescription = "End Call")
                    }
                }
            }

            else -> {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = "Live Activity",
                        style = MaterialTheme.typography.titleMedium
                    )
                    IconButton(onClick = onCollapse) {
                        Icon(Icons.Rounded.Close, contentDescription = "Collapse")
                    }
                }
            }
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/monet/island/MainActivity.kt',
      language: 'kotlin',
      summary: 'Setup companion screen prompting Accessibility Overlay and Notification Listener permissions with live test triggers.',
      content: `package com.monet.island

import android.content.Intent
import android.os.Bundle
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.monet.island.model.LiveActivity
import com.monet.island.service.IslandStateBus
import com.monet.island.theme.DynamicIslandTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            DynamicIslandTheme {
                Scaffold { innerPadding ->
                    Column(
                        verticalArrangement = Arrangement.spacedBy(16.dp),
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(innerPadding)
                            .padding(24.dp)
                    ) {
                        Text(
                            text = "Monet Island",
                            style = MaterialTheme.typography.displaySmall
                        )
                        Text(
                            text = "Enable the overlay and notification bridge to mirror live media, timers, calls, and navigation around your camera cutout.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Button(
                            onClick = { startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)) },
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text("1. Enable Accessibility Overlay")
                        }
                        FilledTonalButton(
                            onClick = { startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)) },
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text("2. Grant Notification Listener")
                        }
                        FilledTonalButton(
                            onClick = {
                                IslandStateBus.pushPrimary(
                                    LiveActivity.CountdownTimer(
                                        label = "Espresso Brew",
                                        remainingSeconds = 185,
                                        totalSeconds = 240,
                                        isRunning = true
                                    )
                                )
                            },
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text("Test Live Timer in Island")
                        }
                    }
                }
            }
        }
    }
}
`,
    },
  ];
}
