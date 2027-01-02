import { AddressIdenticon } from '../../../controls/ui/AddressIdenticon';
import { $contract } from '@dequanto/utils/$contract';
import type { AppRow } from '../../streams/EventsPipeline';

export namespace AccessControlData {
    const names = new Map(['PROPOSER_ROLE', 'EXECUTOR_ROLE', 'CANCELLER_ROLE', 'TIMELOCK_ADMIN_ROLE',
        'MINTER_ROLE', 'PAUSER_ROLE', 'BURNER_ROLE', 'UPGRADER_ROLE']
        .map(name => [$contract.keccak256(name).toLowerCase(), name] as const));

    function roleName(id: string) {
        return /^0x0+$/.test(id) ? 'DEFAULT_ADMIN_ROLE' : names.get(id.toLowerCase()) ?? id;
    }

    export function roles(rows: AppRow[], labels = new Map<string, string>()) {
        return rows.map(row => ({
            id: row.key,
            name: roleName(row.key),
            members: row.members.map(member => ({
                address: member.key,
                icon: AddressIdenticon.toDataUrl(member.key),
                name: labels.get(member.key.toLowerCase())
            }))
        }));
    }

    export function changes(rows: AppRow[], explorer: string) {
        return rows.flatMap(row => row.list)
            .sort((a, b) => b.blockNumber - a.blockNumber || b.logIndex - a.logIndex)
            .map(log => {
                const { role, account, sender, previousAdminRole, newAdminRole } = log.params;
                const admin = log.event === 'RoleAdminChanged';
                return {
                    label: admin ? 'Admin changed' : log.event === 'RoleGranted' ? 'Granted' : 'Revoked',
                    role,
                    name: roleName(role),
                    account,
                    sender,
                    change: admin ? roleName(previousAdminRole) + ' -> ' + roleName(newAdminRole) : '',
                    block: log.blockNumber,
                    time: log.blockTimestamp ? new Date(log.blockTimestamp * 1_000).toLocaleString() : '',
                    hash: log.transactionHash,
                    url: explorer && log.transactionHash ? explorer + '/tx/' + encodeURIComponent(log.transactionHash) : ''
                };
            });
    }
}
