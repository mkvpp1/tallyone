export interface AndroidSourceFile {
  id: string;
  title: string;
  path: string;
  language: 'kotlin' | 'xml';
  summary: string;
  requiredForPaste: boolean;
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidSourceFile[] = [
  {
    id: 'build-gradle',
    title: 'build.gradle.kts',
    path: 'app/build.gradle.kts',
    language: 'kotlin',
    summary: 'App-level Gradle config targeting API 35, minSdk 24, ViewBinding, and zero third-party dependencies.',
    requiredForPaste: true,
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.technoworm.tallyone"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.technoworm.tallyone"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        viewBinding = true
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.constraintlayout:constraintlayout:2.2.0")

    testImplementation("junit:junit:4.13.2")
    androidTestImplementation("androidx.test.ext:junit:1.2.1")
    androidTestImplementation("androidx.test.espresso:espresso-core:3.6.1")
}
`,
  },
  {
    id: 'manifest',
    title: 'AndroidManifest.xml',
    path: 'app/src/main/AndroidManifest.xml',
    language: 'xml',
    summary: 'Zero permissions declared, allowBackup disabled for strict local-only privacy, launcher activity set.',
    requiredForPaste: true,
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- Zero permissions requested: no internet, location, storage, or telemetry -->

    <application
        android:allowBackup="false"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.Tallyone">

        <activity
            android:name="com.technoworm.tallyone.MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

    </application>

</manifest>
`,
  },
  {
    id: 'main-activity',
    title: 'MainActivity.kt',
    path: 'app/src/main/java/com/technoworm/tallyone/MainActivity.kt',
    language: 'kotlin',
    summary: 'Edge-to-edge API 35 support, ViewBinding, SharedPreferences persistence, and +1 / -1 / Reset actions.',
    requiredForPaste: true,
    content: `package com.technoworm.tallyone

import android.content.Context
import android.os.Bundle
import android.view.HapticFeedbackConstants
import android.view.View
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.updatePadding
import com.technoworm.tallyone.databinding.ActivityMainBinding

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private var count: Int = 0

    private val prefs by lazy {
        getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        applySystemBarInsets(binding.main)

        count = prefs.getInt(KEY_COUNT, 0)
        updateCounterDisplay()

        binding.btnIncrement.setOnClickListener { view ->
            count += 1
            persistAndDisplay(view)
        }

        binding.btnDecrement.setOnClickListener { view ->
            count -= 1
            persistAndDisplay(view)
        }

        binding.btnReset.setOnClickListener { view ->
            if (count != 0) {
                count = 0
                persistAndDisplay(view)
            }
        }
    }

    private fun persistAndDisplay(sourceView: View) {
        prefs.edit().putInt(KEY_COUNT, count).apply()
        updateCounterDisplay()
        sourceView.performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP)
    }

    private fun updateCounterDisplay() {
        binding.tvCount.text = count.toString()
        binding.tvCount.contentDescription = getString(R.string.cd_counter, count)
    }

    private fun applySystemBarInsets(rootView: View) {
        val baseLeft = rootView.paddingLeft
        val baseTop = rootView.paddingTop
        val baseRight = rootView.paddingRight
        val baseBottom = rootView.paddingBottom

        ViewCompat.setOnApplyWindowInsetsListener(rootView) { view, windowInsets ->
            val bars = windowInsets.getInsets(WindowInsetsCompat.Type.systemBars())
            view.updatePadding(
                left = baseLeft + bars.left,
                top = baseTop + bars.top,
                right = baseRight + bars.right,
                bottom = baseBottom + bars.bottom
            )
            windowInsets
        }
    }

    companion object {
        private const val PREFS_NAME = "tallyone_prefs"
        private const val KEY_COUNT = "tally_count"
    }
}
`,
  },
  {
    id: 'activity-main',
    title: 'activity_main.xml',
    path: 'app/src/main/res/layout/activity_main.xml',
    language: 'xml',
    summary: 'Material 3 single-screen layout with tabular 96sp counter, dominant +1 CTA, smaller -1, and Reset.',
    requiredForPaste: true,
    content: `<?xml version="1.0" encoding="utf-8"?>
<androidx.constraintlayout.widget.ConstraintLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    xmlns:tools="http://schemas.android.com/tools"
    android:id="@+id/main"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:paddingHorizontal="24dp"
    android:paddingVertical="24dp"
    tools:context="com.technoworm.tallyone.MainActivity">

    <com.google.android.material.textview.MaterialTextView
        android:id="@+id/tvAppTitle"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="12dp"
        android:letterSpacing="0.04"
        android:text="@string/app_name"
        android:textAppearance="?attr/textAppearanceTitleMedium"
        android:textColor="?attr/colorOnSurfaceVariant"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toTopOf="parent" />

    <com.google.android.material.textview.MaterialTextView
        android:id="@+id/tvCount"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:fontFamily="sans-serif-medium"
        android:fontFeatureSettings="tnum"
        android:gravity="center"
        android:includeFontPadding="false"
        android:maxLines="1"
        android:text="@string/initial_count"
        android:textColor="?attr/colorOnSurface"
        android:textSize="96sp"
        app:layout_constraintBottom_toTopOf="@id/btnIncrement"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toBottomOf="@id/tvAppTitle"
        app:layout_constraintVertical_bias="0.52"
        tools:text="42" />

    <com.google.android.material.button.MaterialButton
        android:id="@+id/btnIncrement"
        style="@style/Widget.Material3.Button"
        android:layout_width="0dp"
        android:layout_height="88dp"
        android:layout_marginBottom="16dp"
        android:contentDescription="@string/cd_increment"
        android:text="@string/increment_label"
        android:textSize="32sp"
        app:cornerRadius="28dp"
        app:layout_constraintBottom_toTopOf="@id/btnDecrement"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintWidth_max="320dp" />

    <com.google.android.material.button.MaterialButton
        android:id="@+id/btnDecrement"
        style="@style/Widget.Material3.Button.TonalButton"
        android:layout_width="168dp"
        android:layout_height="56dp"
        android:layout_marginBottom="12dp"
        android:contentDescription="@string/cd_decrement"
        android:text="@string/decrement_label"
        android:textSize="20sp"
        app:cornerRadius="20dp"
        app:layout_constraintBottom_toTopOf="@id/btnReset"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent" />

    <com.google.android.material.button.MaterialButton
        android:id="@+id/btnReset"
        style="@style/Widget.Material3.Button.TextButton"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginBottom="20dp"
        android:contentDescription="@string/cd_reset"
        android:minWidth="96dp"
        android:minHeight="48dp"
        android:text="@string/reset_label"
        android:textSize="15sp"
        app:layout_constraintBottom_toBottomOf="parent"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent" />

</androidx.constraintlayout.widget.ConstraintLayout>
`,
  },
  {
    id: 'strings',
    title: 'strings.xml',
    path: 'app/src/main/res/values/strings.xml',
    language: 'xml',
    summary: 'App label set to "tallyone" plus button labels and TalkBack accessibility strings.',
    requiredForPaste: true,
    content: `<resources>
    <string name="app_name">tallyone</string>
    <string name="initial_count">0</string>
    <string name="increment_label">+1</string>
    <string name="decrement_label">-1</string>
    <string name="reset_label">Reset</string>
    <string name="cd_counter">Current count: %1$d</string>
    <string name="cd_increment">Increase count by one</string>
    <string name="cd_decrement">Decrease count by one</string>
    <string name="cd_reset">Reset count to zero</string>
</resources>
`,
  },
  {
    id: 'themes-light',
    title: 'themes.xml (Light)',
    path: 'app/src/main/res/values/themes.xml',
    language: 'xml',
    summary: 'Material 3 DayNight theme tailored to tallyone deep navy & slate palette.',
    requiredForPaste: false,
    content: `<resources>
    <style name="Theme.Tallyone" parent="Theme.Material3.DayNight.NoActionBar">
        <item name="colorPrimary">#0B1F3A</item>
        <item name="colorOnPrimary">#FFFFFF</item>
        <item name="colorSecondaryContainer">#E2E8F0</item>
        <item name="colorOnSecondaryContainer">#0F172A</item>
        <item name="android:colorBackground">#F6F8FB</item>
        <item name="colorSurface">#F6F8FB</item>
        <item name="colorOnSurface">#0F172A</item>
        <item name="colorOnSurfaceVariant">#64748B</item>
    </style>
</resources>
`,
  },
  {
    id: 'themes-night',
    title: 'themes.xml (Dark)',
    path: 'app/src/main/res/values-night/themes.xml',
    language: 'xml',
    summary: 'High-contrast silver-on-navy dark mode palette matching the tallyone_512.jpg badge.',
    requiredForPaste: false,
    content: `<resources>
    <style name="Theme.Tallyone" parent="Theme.Material3.DayNight.NoActionBar">
        <item name="colorPrimary">#CBD5E1</item>
        <item name="colorOnPrimary">#08182E</item>
        <item name="colorSecondaryContainer">#1E293B</item>
        <item name="colorOnSecondaryContainer">#E2E8F0</item>
        <item name="android:colorBackground">#081220</item>
        <item name="colorSurface">#081220</item>
        <item name="colorOnSurface">#F8FAFC</item>
        <item name="colorOnSurfaceVariant">#94A3B8</item>
    </style>
</resources>
`,
  },
  {
    id: 'ic-launcher',
    title: 'ic_launcher.xml',
    path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
    language: 'xml',
    summary: 'Adaptive launcher icon definition combining navy background and silver badge foreground.',
    requiredForPaste: false,
    content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
  },
  {
    id: 'ic-launcher-round',
    title: 'ic_launcher_round.xml',
    path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml',
    language: 'xml',
    summary: 'Round adaptive launcher icon definition for circular launcher masks.',
    requiredForPaste: false,
    content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
  },
  {
    id: 'ic-bg',
    title: 'ic_launcher_background.xml',
    path: 'app/src/main/res/drawable/ic_launcher_background.xml',
    language: 'xml',
    summary: 'Solid deep navy (#08182E) adaptive background layer matching tallyone_512.jpg.',
    requiredForPaste: false,
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#08182E"
        android:pathData="M0,0h108v108h-108z" />
</vector>
`,
  },
  {
    id: 'ic-fg',
    title: 'ic_launcher_foreground.xml',
    path: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
    language: 'xml',
    summary: 'Vector adaptive foreground (silver ring, +1, and 5-bar tally mark scaled inside 66dp safe zone).',
    requiredForPaste: false,
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:aapt="http://schemas.android.com/aapt"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">

    <!-- Outer metallic silver circular ring inside 66dp adaptive safe zone -->
    <path
        android:pathData="M54,23 A31,31 0 1,1 53.99,23 Z"
        android:strokeWidth="2.4">
        <aapt:attr name="android:strokeColor">
            <gradient
                android:endX="78"
                android:endY="80"
                android:startX="30"
                android:startY="28"
                android:type="linear">
                <item android:color="#F8FAFC" android:offset="0.0" />
                <item android:color="#94A3B8" android:offset="0.5" />
                <item android:color="#E2E8F0" android:offset="1.0" />
            </gradient>
        </aapt:attr>
    </path>

    <!-- Silver Plus (+) sign -->
    <path
        android:pathData="M35.5,41 H40.5 V48 H47.5 V53 H40.5 V60 H35.5 V53 H28.5 V48 H35.5 Z">
        <aapt:attr name="android:fillColor">
            <gradient
                android:endX="48"
                android:endY="62"
                android:startX="28"
                android:startY="40"
                android:type="linear">
                <item android:color="#F8FAFC" android:offset="0.0" />
                <item android:color="#CBD5E1" android:offset="0.55" />
                <item android:color="#94A3B8" android:offset="1.0" />
            </gradient>
        </aapt:attr>
    </path>

    <!-- Silver Numeral 1 -->
    <path
        android:pathData="M55,39.5 L62,34.5 H66.5 V67.5 H60 V42.5 L55,46 Z">
        <aapt:attr name="android:fillColor">
            <gradient
                android:endX="67"
                android:endY="68"
                android:startX="55"
                android:startY="34"
                android:type="linear">
                <item android:color="#F8FAFC" android:offset="0.0" />
                <item android:color="#CBD5E1" android:offset="0.55" />
                <item android:color="#94A3B8" android:offset="1.0" />
            </gradient>
        </aapt:attr>
    </path>

    <!-- Five-bar tally mark at bottom center -->
    <path
        android:fillColor="#E2E8F0"
        android:pathData="M43.5,63.5h1.5v7h-1.5z M46.5,63.5h1.5v7h-1.5z M49.5,63.5h1.5v7h-1.5z M52.5,63.5h1.5v7h-1.5z" />
    <path
        android:pathData="M41.5,69.5 L56,64.5"
        android:strokeColor="#F8FAFC"
        android:strokeWidth="1.5" />
</vector>
`,
  },
];
