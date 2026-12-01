package in.ruchibazaar.delivery;

import android.Manifest;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import java.util.ArrayList;
import java.util.List;

public class MainActivity extends BridgeActivity {
    private static final int PERMISSION_REQUEST_CODE = 3001;
    private boolean permissionsRequested = false;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setupWindowAndTopMargin();
    }

    @Override
    public void onResume() {
        super.onResume();
        // Request delivery partner permissions (Location & Notifications) once the Activity is resumed
        if (!permissionsRequested) {
            new Handler(Looper.getMainLooper()).postDelayed(this::requestDeliveryPermissions, 1000);
        }
    }

    /**
     * Prevents the delivery partner interface from merging with the top status bar / camera notch.
     * Enforces fitSystemWindows and sets solid branding status bar background.
     */
    private void setupWindowAndTopMargin() {
        try {
            Window window = getWindow();
            if (window != null) {
                window.clearFlags(WindowManager.LayoutParams.FLAG_TRANSLUCENT_STATUS);
                window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
                window.setStatusBarColor(Color.parseColor("#ea580c"));

                // CRITICAL: Tells the window system to fit content strictly inside system windows
                WindowCompat.setDecorFitsSystemWindows(window, true);

                WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(window, window.getDecorView());
                if (controller != null) {
                    controller.setAppearanceLightStatusBars(false); // White icons on dark/orange status bar
                }

                View rootContent = findViewById(android.R.id.content);
                if (rootContent != null) {
                    rootContent.setFitsSystemWindows(true);
                    ViewCompat.setOnApplyWindowInsetsListener(rootContent, (view, windowInsets) -> {
                        Insets insets = windowInsets.getInsets(
                            WindowInsetsCompat.Type.statusBars() | WindowInsetsCompat.Type.displayCutout()
                        );
                        view.setPadding(0, insets.top, 0, 0);
                        return windowInsets;
                    });
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    /**
     * Requests location and notification permissions required for live order delivery & routing
     */
    private void requestDeliveryPermissions() {
        if (permissionsRequested) return;
        try {
            List<String> permissionsNeeded = new ArrayList<>();

            if (ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
                permissionsNeeded.add(Manifest.permission.ACCESS_FINE_LOCATION);
            }
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_COARSE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
                permissionsNeeded.add(Manifest.permission.ACCESS_COARSE_LOCATION);
            }

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                    permissionsNeeded.add(Manifest.permission.POST_NOTIFICATIONS);
                }
            }

            if (!permissionsNeeded.isEmpty()) {
                permissionsRequested = true;
                ActivityCompat.requestPermissions(
                    this,
                    permissionsNeeded.toArray(new String[0]),
                    PERMISSION_REQUEST_CODE
                );
            } else {
                permissionsRequested = true;
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @Override
    public void onStart() {
        super.onStart();
        try {
            WebView webView = getBridge().getWebView();
            if (webView != null) {
                webView.setFitsSystemWindows(true);

                WebSettings settings = webView.getSettings();
                settings.setJavaScriptEnabled(true);
                settings.setDomStorageEnabled(true);
                settings.setDatabaseEnabled(true);
                settings.setGeolocationEnabled(true);

                // Allow cookies and third-party cookies for delivery session management
                CookieManager cookieManager = CookieManager.getInstance();
                cookieManager.setAcceptCookie(true);
                cookieManager.setAcceptThirdPartyCookies(webView, true);

                // Clean User-Agent so Google OAuth does not block with 'disallowed_useragent'
                String customUA = settings.getUserAgentString();
                if (customUA != null) {
                    customUA = customUA.replace("; wv", "").replaceAll("Version\\/\\d+\\.\\d+\\s*", "");
                    settings.setUserAgentString(customUA);
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
