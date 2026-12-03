package org.dari.app;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Opens Naver Maps; location permission and coordinates remain with the map provider. */
@CapacitorPlugin(name = "PhotoStudioFinder")
public class PhotoStudioFinderPlugin extends Plugin {
    @PluginMethod public void search(PluginCall call) {
        String query = call.getString("query", "").trim();
        if (query.isEmpty() || query.length() > 200 || query.chars().anyMatch(c -> Character.isISOControl(c))) {
            call.reject("Invalid search term", "INVALID_SEARCH"); return;
        }
        Uri app = new Uri.Builder().scheme("nmap").authority("search")
            .appendQueryParameter("query", query)
            .appendQueryParameter("appname", getContext().getPackageName()).build();
        Uri web = Uri.parse("https://map.naver.com/p/search/" + Uri.encode(query));
        getActivity().runOnUiThread(() -> {
            String opened = "app";
            try {
                Intent intent = new Intent(Intent.ACTION_VIEW, app);
                intent.addCategory(Intent.CATEGORY_BROWSABLE);
                intent.setPackage("com.nhn.android.nmap");
                try { getActivity().startActivity(intent); }
                catch (ActivityNotFoundException | SecurityException unavailable) {
                    getActivity().startActivity(new Intent(Intent.ACTION_VIEW, web));
                    opened = "web";
                }
                JSObject result = new JSObject(); result.put("opened", opened); call.resolve(result);
            } catch (Exception error) { call.reject("Could not open Maps", "MAP_UNAVAILABLE"); }
        });
    }
}
