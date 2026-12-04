package org.dari.app;

import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.AtomicFile;
import android.util.Base64;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import java.security.MessageDigest;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import org.json.JSONObject;

/** Account-scoped authenticated encryption. Keys and no-backup ciphertext stay on this installation. */
@CapacitorPlugin(name = "PrivateDraftVault")
public class PrivateDraftVaultPlugin extends Plugin {
    private static final Object LOCK = new Object();
    private static final int LIMIT = 8 * 1024 * 1024;
    @PluginMethod public void read(PluginCall call) { execute(call, 0); }
    @PluginMethod public void write(PluginCall call) { execute(call, 1); }
    @PluginMethod public void remove(PluginCall call) { execute(call, 2); }
    private void execute(PluginCall call, int mode) {
        boolean writing=mode==1;
        getBridge().execute(() -> {
            synchronized (LOCK) {
                try {
                    String scope=call.getString("scope", "");
                    String prefix="dari.question-translations.v1.account.";
                    if (!scope.startsWith(prefix) || scope.length()>500 || scope.length()==prefix.length()) throw new Exception();
                    byte[] aad=("DARI private draft v1\0"+scope).getBytes(StandardCharsets.UTF_8);
                    StringBuilder hash=new StringBuilder();
                    for(byte value:MessageDigest.getInstance("SHA-256").digest(scope.getBytes(StandardCharsets.UTF_8))) hash.append(String.format("%02x",value & 0xff));
                    File folder=new File(getContext().getNoBackupFilesDir(),"private-drafts-v1");
                    if(!folder.isDirectory() && !folder.mkdirs()) throw new Exception();
                    File path=new File(folder,hash+".json");
                    AtomicFile file=new AtomicFile(path);
                    if(mode==0 && !path.exists() && !new File(path+".bak").exists()) {
                        JSObject result=new JSObject(); result.put("value",JSONObject.NULL); call.resolve(result); return;
                    }
                    String alias="dari.private-draft.v1."+hash;
                    KeyStore keys=KeyStore.getInstance("AndroidKeyStore"); keys.load(null);
                    if(mode==2) {
                        file.delete();if(path.exists()||new File(path+".bak").exists())throw new Exception();
                        if(keys.containsAlias(alias))keys.deleteEntry(alias);
                        call.resolve();return;
                    }
                    SecretKey key=(SecretKey)keys.getKey(alias,null);
                    if(key==null) {
                        if(!writing || path.exists() || new File(path+".bak").exists()) throw new Exception();
                        KeyGenerator generator=KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES,"AndroidKeyStore");
                        generator.init(new KeyGenParameterSpec.Builder(alias,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT)
                            .setKeySize(256).setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).setRandomizedEncryptionRequired(true).build());
                        key=generator.generateKey();
                    }
                    Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");
                    if(writing) {
                        String value=call.getString("value", "");
                        byte[] plain=value.getBytes(StandardCharsets.UTF_8);
                        if(plain.length==0 || plain.length>LIMIT) throw new Exception();
                        cipher.init(Cipher.ENCRYPT_MODE,key); cipher.updateAAD(aad);
                        JSONObject sealed=new JSONObject().put("version",1)
                            .put("iv",Base64.encodeToString(cipher.getIV(),Base64.NO_WRAP))
                            .put("ciphertext",Base64.encodeToString(cipher.doFinal(plain),Base64.NO_WRAP));
                        FileOutputStream stream=null;
                        try { stream=file.startWrite(); stream.write(sealed.toString().getBytes(StandardCharsets.UTF_8)); file.finishWrite(stream); }
                        catch(Exception error) { if(stream!=null)file.failWrite(stream); throw error; }
                        call.resolve();
                    } else {
                        if(path.length()>LIMIT*2L) throw new Exception();
                        JSONObject sealed=new JSONObject(new String(file.readFully(),StandardCharsets.UTF_8));
                        if(sealed.getInt("version")!=1) throw new Exception();
                        byte[] iv=Base64.decode(sealed.getString("iv"),Base64.NO_WRAP);
                        if(iv.length!=12)throw new Exception();
                        cipher.init(Cipher.DECRYPT_MODE,key,new GCMParameterSpec(128,iv)); cipher.updateAAD(aad);
                        byte[] plain=cipher.doFinal(Base64.decode(sealed.getString("ciphertext"),Base64.NO_WRAP));
                        JSObject result=new JSObject(); result.put("value",new String(plain,StandardCharsets.UTF_8)); call.resolve(result);
                    }
                } catch(Exception error) {
                    // Never include account IDs, answers, keys or ciphertext in an error/log.
                    call.reject(writing?"Could not save the encrypted draft":"Could not read the encrypted draft",writing?"DRAFT_SAVE_FAILED":"DRAFT_LOAD_FAILED");
                }
            }
        });
    }
}
