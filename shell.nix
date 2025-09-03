let
  nixpkgs = fetchTarball
    "https://github.com/NixOS/nixpkgs/archive/refs/tags/25.05.tar.gz";
  pkgs = import nixpkgs { };
in

pkgs.mkShell {
  buildInputs = with pkgs; [
    # Java
    openjdk17 # or openjdk11, openjdk21 depending on project requirements

    # Build tools (include both, the unused one won't hurt)
    maven
    gradle

    # Useful tools
    curl
    wget
  ];

  shellHook = ''
    echo "Java development environment loaded!"
    echo "Java version: $(java -version 2>&1 | head -n 1)"
    export JAVA_HOME=${pkgs.openjdk17}
  '';
}
