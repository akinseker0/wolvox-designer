// ForceDecompile.java — force-create a function at each given address and decompile it.
// args: <inputListFile> <outDir>
// inputListFile lines: "0xADDRESS Name"  (whitespace separated)
import java.io.*;
import java.util.*;
import ghidra.app.script.GhidraScript;
import ghidra.app.decompiler.*;
import ghidra.program.model.address.Address;
import ghidra.program.model.listing.Function;
import ghidra.program.model.symbol.SourceType;

public class ForceDecompile extends GhidraScript {
    @Override
    public void run() throws Exception {
        String[] args = getScriptArgs();
        if (args.length < 2) { println("ERR: need <inputListFile> <outDir>"); return; }
        File listFile = new File(args[0]);
        File outDir = new File(args[1]);
        outDir.mkdirs();

        DecompInterface decomp = new DecompInterface();
        DecompileOptions opts = new DecompileOptions();
        decomp.setOptions(opts);
        decomp.toggleCCode(true);
        decomp.toggleSyntaxTree(true);
        decomp.setSimplificationStyle("decompile");
        if (!decomp.openProgram(currentProgram)) {
            println("ERR: decomp.openProgram failed: " + decomp.getLastMessage());
            return;
        }

        BufferedReader br = new BufferedReader(new FileReader(listFile));
        String line;
        while ((line = br.readLine()) != null) {
            line = line.trim();
            if (line.isEmpty() || line.startsWith("#")) continue;
            String[] parts = line.split("\\s+");
            String addrStr = parts[0];
            String name = parts.length > 1 ? parts[1] : addrStr;
            File errF = new File(outDir, name + ".err");
            try {
                long off = Long.parseLong(addrStr.replace("0x", ""), 16);
                Address addr = currentProgram.getAddressFactory()
                        .getDefaultAddressSpace().getAddress(off);

                Function func = getFunctionAt(addr);
                if (func == null) {
                    // ensure disassembled, then create the function
                    if (getInstructionAt(addr) == null) {
                        disassemble(addr);
                    }
                    func = createFunction(addr, name);
                }
                if (func == null) {
                    func = getFunctionContaining(addr);
                }
                if (func == null) {
                    write(errF, "no function could be created at " + addrStr);
                    println("FAIL " + name + " @" + addrStr + " : createFunction null");
                    continue;
                }

                DecompileResults res = decomp.decompileFunction(func, 120, monitor);
                if (res == null || !res.decompileCompleted()) {
                    String m = (res == null) ? "null" : res.getErrorMessage();
                    write(errF, "decompile failed: " + m);
                    println("FAIL " + name + " @" + addrStr + " : " + m);
                    continue;
                }
                DecompiledFunction df = res.getDecompiledFunction();
                String c = (df != null) ? df.getC() : null;
                if (c == null || c.length() < 10) {
                    write(errF, "empty pseudocode");
                    println("FAIL " + name + " @" + addrStr + " : empty");
                    continue;
                }
                File outF = new File(outDir, name + ".c");
                StringBuilder sb = new StringBuilder();
                sb.append("// ").append(func.getName()).append("  entry=").append(addr)
                  .append("  body=").append(func.getBody().getNumAddresses()).append(" bytes\n");
                sb.append("// (Ghidra 12.1.4 force-created function; static analysis)\n\n");
                sb.append(c);
                write(outF, sb.toString());
                if (errF.exists()) errF.delete();
                println("OK   " + name + " @" + addrStr + " : " + c.length() + " chars");
            } catch (Exception e) {
                write(errF, "exception: " + e);
                println("FAIL " + name + " : " + e);
            }
        }
        br.close();
        decomp.dispose();
        println("FORCEDECOMPILE_DONE");
    }

    private void write(File f, String s) throws IOException {
        try (Writer w = new OutputStreamWriter(new FileOutputStream(f), "UTF-8")) { w.write(s); }
    }
}
