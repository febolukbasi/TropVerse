// Compiles and runs many small Java programs in one JVM, for verify_java_practice.mjs.
// Input file: programs separated by \u0001, each "id\u0002source". Output: id, ok|fail, base64 of what it printed.
import java.io.*;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import javax.tools.*;

public class CheckJava {
    static final Map<String, ByteArrayOutputStream> classes = new HashMap<>();

    public static void main(String[] args) throws Exception {
        JavaCompiler javac = ToolProvider.getSystemJavaCompiler();
        StandardJavaFileManager std = javac.getStandardFileManager(null, null, null);
        JavaFileManager files = new ForwardingJavaFileManager<>(std) {
            @Override
            public JavaFileObject getJavaFileForOutput(Location loc, String name, JavaFileObject.Kind kind, FileObject sibling) {
                return new SimpleJavaFileObject(URI.create("mem:///" + name + ".class"), kind) {
                    @Override
                    public OutputStream openOutputStream() {
                        ByteArrayOutputStream b = new ByteArrayOutputStream();
                        classes.put(name, b);
                        return b;
                    }
                };
            }
        };
        PrintStream real = System.out;
        for (String entry : Files.readString(Path.of(args[0])).split("\u0001")) {
            String[] parts = entry.split("\u0002", 2);
            classes.clear();
            var source = new SimpleJavaFileObject(URI.create("mem:///Main.java"), JavaFileObject.Kind.SOURCE) {
                @Override
                public CharSequence getCharContent(boolean ignore) {
                    return parts[1];
                }
            };
            boolean ok = javac.getTask(Writer.nullWriter(), files, d -> {}, List.of("-nowarn", "-proc:none"), null, List.of(source)).call();
            ByteArrayOutputStream printed = new ByteArrayOutputStream() {
                @Override
                public synchronized void write(byte[] b, int off, int len) {
                    if (size() > 4000) throw new IllegalStateException("too much output");
                    super.write(b, off, len);
                }
            };
            if (ok) {
                ClassLoader loader = new ClassLoader() {
                    @Override
                    protected Class<?> findClass(String name) throws ClassNotFoundException {
                        var b = classes.get(name);
                        if (b == null) throw new ClassNotFoundException(name);
                        byte[] bytes = b.toByteArray();
                        return defineClass(name, bytes, 0, bytes.length);
                    }
                };
                boolean[] failed = {false};
                System.setOut(new PrintStream(printed, true, StandardCharsets.UTF_8));
                Thread t = new Thread(() -> {
                    try {
                        var main = loader.loadClass("Main").getDeclaredMethod("main", String[].class);
                        main.setAccessible(true);
                        main.invoke(null, (Object) new String[0]);
                    } catch (Throwable e) {
                        failed[0] = true;
                    }
                });
                t.setDaemon(true);
                t.start();
                t.join(1000);
                ok = !t.isAlive() && !failed[0];
                System.setOut(real);
            }
            real.println(parts[0] + " " + (ok ? "ok" : "fail") + " " + Base64.getEncoder().encodeToString(printed.toByteArray()));
        }
        System.exit(0);
    }
}
