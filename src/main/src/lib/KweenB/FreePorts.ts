/**
 * Finding network ports that no other program on this computer uses.
 */

import dgram from "dgram";

/**
 * Is this UDP port free, for both kinds of addresses?
 * @param port The port
 */
const isUdpPortFree = async (port: number): Promise<boolean> => {
  const free = (type: "udp4" | "udp6", address: string) =>
    new Promise<boolean>((resolve) => {
      const socket = dgram.createSocket(type);
      socket.once("error", () => {
        socket.close();
        resolve(false);
      });
      socket.bind(port, address, () => socket.close(() => resolve(true)));
    });
  return (await free("udp4", "0.0.0.0")) && (await free("udp6", "::"));
};

/**
 * The first port of a row of UDP ports that are all free
 * @param from Where to start looking
 * @param count How many ports in a row are needed
 * @param until Where to stop looking
 * @returns The first port of the row, null when there is no such row
 */
export const findFreeUdpPorts = async (
  from: number,
  count: number,
  until: number
): Promise<number | null> => {
  let first = from;
  while (first + count <= until) {
    let taken = -1;
    for (let port = first; port < first + count; port += 1) {
      // eslint-disable-next-line no-await-in-loop
      if (!(await isUdpPortFree(port))) {
        taken = port;
        break;
      }
    }
    if (taken === -1) return first;
    // go on behind the port that is taken
    first = taken + 1;
  }
  return null;
};
