/**
 * Lets the dev app's HTTPS traffic be read in a proxy such as Charles. Release builds are untouched.
 *
 * Android apps trust only the system's certificate authorities, so they refuse a proxy that
 * decrypts HTTPS with its own root certificate. For the debug build types this adds a network
 * security config that also trusts:
 *
 * 1. certificates the user installed on the device, where its Settings offer that, and
 * 2. the proxy's root certificate saved at certs/debug-proxy-ca.pem, which the build then embeds.
 *    Android TV usually has no screen for installing a certificate, so this is the way there. The
 *    file is gitignored (`*.pem`): every Charles install makes its own certificate.
 *
 * It keeps cleartext HTTP allowed, as the debug manifest's `usesCleartextTraffic` did: a network
 * security config replaces that flag, and the dev app loads its JS from Metro over HTTP.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { withDangerousMod } from 'expo/config-plugins';

import type { ConfigPlugin } from 'expo/config-plugins';

const MARKER = '@generated withDebugProxyTrust';
/** Expo's debug build types; each has its own manifest overlay in app/src/<name>. */
const DEBUG_SOURCE_SETS = ['debug', 'debugOptimized'];
const PROXY_CA_PATH = path.join('certs', 'debug-proxy-ca.pem');
const PROXY_CA_RESOURCE = 'debug_proxy_ca';
const CONFIG_RESOURCE = 'debug_network_security_config';

const buildNetworkSecurityConfig = (trustsProxyCa: boolean): string =>
  [
    '<?xml version="1.0" encoding="utf-8"?>',
    `<!-- ${MARKER}: debug builds only, see plugins/withDebugProxyTrust.ts -->`,
    '<network-security-config>',
    '    <base-config cleartextTrafficPermitted="true">',
    '        <trust-anchors>',
    '            <certificates src="system" />',
    '            <certificates src="user" />',
    ...(trustsProxyCa ? [`            <certificates src="@raw/${PROXY_CA_RESOURCE}" />`] : []),
    '        </trust-anchors>',
    '    </base-config>',
    '</network-security-config>',
    '',
  ].join('\n');

const addNetworkSecurityConfig = (manifest: string, manifestPath: string): string => {
  if (manifest.includes('android:networkSecurityConfig=')) {
    return manifest;
  }

  const applicationPattern = /<application\b/;

  if (!applicationPattern.test(manifest)) {
    throw new Error(`withDebugProxyTrust: no <application> element in ${manifestPath}`);
  }

  return manifest.replace(
    applicationPattern,
    `<application android:networkSecurityConfig="@xml/${CONFIG_RESOURCE}"`,
  );
};

const withDebugProxyTrust: ConfigPlugin = (config) =>
  withDangerousMod(config, [
    'android',
    (modConfig) => {
      const { platformProjectRoot, projectRoot } = modConfig.modRequest;
      const proxyCaPath = path.join(projectRoot, PROXY_CA_PATH);
      const trustsProxyCa = existsSync(proxyCaPath);

      for (const sourceSet of DEBUG_SOURCE_SETS) {
        const sourceSetDirectory = path.join(platformProjectRoot, 'app', 'src', sourceSet);
        const manifestPath = path.join(sourceSetDirectory, 'AndroidManifest.xml');

        if (!existsSync(manifestPath)) {
          continue;
        }

        const xmlDirectory = path.join(sourceSetDirectory, 'res', 'xml');
        const rawDirectory = path.join(sourceSetDirectory, 'res', 'raw');
        const embeddedCaPath = path.join(rawDirectory, `${PROXY_CA_RESOURCE}.pem`);

        mkdirSync(xmlDirectory, { recursive: true });
        writeFileSync(
          path.join(xmlDirectory, `${CONFIG_RESOURCE}.xml`),
          buildNetworkSecurityConfig(trustsProxyCa),
        );

        if (trustsProxyCa) {
          mkdirSync(rawDirectory, { recursive: true });
          copyFileSync(proxyCaPath, embeddedCaPath);
        } else {
          // A prebuild without --clean keeps a certificate that has since been removed.
          rmSync(embeddedCaPath, { force: true });
        }

        writeFileSync(
          manifestPath,
          addNetworkSecurityConfig(readFileSync(manifestPath, 'utf8'), manifestPath),
        );
      }

      return modConfig;
    },
  ]);

export default withDebugProxyTrust;
