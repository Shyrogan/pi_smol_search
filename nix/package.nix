{
  perSystem = {pkgs, ...}: {
    packages.default = pkgs.buildNpmPackage {
      pname = "pi-readability";
      version = (builtins.fromJSON (builtins.readFile ../package.json)).version;
      src = ../.;
      npmDepsHash = "sha256-CCDqcVjRdYqJcCiFeQ7whgoVc2DJ9uWG1i40yItMRLQ=";
      # Kreuzberg declares unpublished musl binaries that break offline npm ci.
      postPatch = ''
        sed -i '/@kreuzberg\/html-to-markdown-node-linux-.*-musl"/d' package-lock.json
      '';
      npmFlags = ["--omit=peer" "--ignore-scripts"];
      dontNpmBuild = true;
      installPhase = ''
        mkdir -p "$out"
        cp -r package.json src node_modules "$out/"
      '';
    };
  };
}
