{
  description = "Development shell for kikos.dev";

  inputs.nixpkgs.url = "https://channels.nixos.org/nixpkgs-unstable/nixexprs.tar.zst";

  outputs = { nixpkgs, ... }: {
    devShells = nixpkgs.lib.genAttrs nixpkgs.lib.systems.flakeExposed (system: {
      default = nixpkgs.legacyPackages.${system}.mkShellNoCC {
        packages = [ nixpkgs.legacyPackages.${system}.zola ];
      };
    });
  };
}
