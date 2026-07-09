import React, { useState } from 'react';
import { DecodedInstruction } from '../lib/types';
import { getProgramDescription } from '../lib/program-descriptions';

export interface BatchTransactionItem {
  rawTx: string;
  programIds: string[];
  decodedInstructions?: (DecodedInstruction | null)[];
  status: 'decoding' | 'decoded';
}

export interface DecodedPanelProps {
  activeBatch: {
    batchId: string;
    provider?: string;
    batchSize: number;
    transactions: {
      [index: number]: BatchTransactionItem;
    };
  } | null;
  onClear: () => void;
}

const shortenAddress = (address: string) => {
  if (!address || address.length < 10) return address;
  return `${address.slice(0, 6)}...${address.slice(-6)}`;
};

const AccountPubkey: React.FC<{ pubkey: string }> = ({ pubkey }) => {
  const [copied, setCopied] = useState(false);
  
  const handleCopy = () => {
    navigator.clipboard.writeText(pubkey);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };
  
  return (
    <span 
      className="rawsight-account-pubkey" 
      onClick={handleCopy} 
      title="Click to copy full address"
    >
      {copied ? '✓ Copied!' : shortenAddress(pubkey)}
    </span>
  );
};

export const DecodedPanel: React.FC<DecodedPanelProps> = ({
  activeBatch,
  onClear,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [selectedTxIdx, setSelectedTxIdx] = useState<number>(0);
  const [lastBatchId, setLastBatchId] = useState<string | null>(null);

  if (!activeBatch) {
    return null;
  }

  // Reset tab selection to 0 when a new batch is intercepted
  if (activeBatch.batchId !== lastBatchId) {
    setLastBatchId(activeBatch.batchId);
    setSelectedTxIdx(0);
  }

  const { provider, batchSize, transactions } = activeBatch;
  const selectedTxItem = transactions[selectedTxIdx];
  
  // Calculate general batch status
  const isAnyDecoding = Object.values(transactions).some(t => t.status === 'decoding');
  const txStatus = isAnyDecoding ? 'decoding' : 'decoded';

  const handleToggleCollapse = () => {
    setIsCollapsed(prev => !prev);
  };

  // Render Collapsed Badge State
  if (isCollapsed) {
    return (
      <div className="rawsight-root">
        <button className="rawsight-badge" onClick={handleToggleCollapse}>
          {txStatus === 'decoding' ? (
            <>
              <div className="rawsight-badge-pulse" />
              <span>Decoding Batch ({Object.values(transactions).filter(t => t.status === 'decoded').length}/{batchSize})...</span>
            </>
          ) : (
            <>
              <span>RawSight: {batchSize > 1 ? `${batchSize} Transactions` : `${Object.values(transactions)[0]?.decodedInstructions?.length || 0} Ix`}</span>
            </>
          )}
        </button>
      </div>
    );
  }

  const programIds = selectedTxItem ? selectedTxItem.programIds : [];
  const decodedInstructions = (selectedTxItem?.decodedInstructions || []).filter((ix): ix is DecodedInstruction => ix !== null);
  const currentTxStatus = selectedTxItem ? selectedTxItem.status : 'decoding';

  return (
    <div className="rawsight-root">
      <div className="rawsight-panel">
        
        {/* Header */}
        <div className="rawsight-header">
          <div className="rawsight-title">
            <h2>RawSight</h2>
            <span className="rawsight-title-tag">Decoder</span>
          </div>
          <button className="rawsight-close-btn" onClick={handleToggleCollapse} title="Collapse Panel">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="4" y1="12" x2="20" y2="12"></line>
            </svg>
          </button>
        </div>

        {/* Body Content */}
        <div className="rawsight-body">
          
          {/* Metadata context */}
          <div className="rawsight-card">
            <div className="rawsight-meta-row">
              <span>Source wallet:</span>
              <span className="rawsight-meta-value">{provider || 'Unknown provider'}</span>
            </div>
            <div className="rawsight-meta-row" style={{ borderBottom: 'none', paddingBottom: 0, marginBottom: 0 }}>
              <span>Batch status:</span>
              <span 
                className="rawsight-meta-value" 
                style={{ color: txStatus === 'decoding' ? '#fbbf24' : '#10b981' }}
              >
                {txStatus === 'decoding' ? 'Analyzing Batch...' : 'Ready'}
              </span>
            </div>
          </div>

          {/* Interacted Programs List (Instant & Persistent) */}
          {programIds.length > 0 && (
            <div className="rawsight-card" style={{ gap: '10px' }}>
              <p className="rawsight-section-title" style={{ textAlign: 'left' }}>Interacted Programs</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'left' }}>
                {programIds.map((pid, idx) => {
                  const desc = getProgramDescription(pid);
                  return (
                    <div key={idx} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', borderBottom: idx < programIds.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none', paddingBottom: idx < programIds.length - 1 ? '8px' : 0 }}>
                      <span style={{ fontSize: '18px', marginTop: '2px' }}>{desc.emoji}</span>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0, flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '4px' }}>
                          <span style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--text-primary)' }}>{desc.name}</span>
                        </div>
                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>{desc.description}</span>
                        <span style={{ fontFamily: 'monospace', fontSize: '9px', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', cursor: 'pointer' }} title="Click to copy program ID" onClick={() => {
                          navigator.clipboard.writeText(pid);
                        }}>{pid}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Multiple Transactions Tab Selector */}
          {batchSize > 1 && (
            <div className="rawsight-tabs-row">
              {Array.from({ length: batchSize }).map((_, idx) => {
                const txState = transactions[idx];
                const isItemDecoding = txState?.status === 'decoding';
                const isActive = selectedTxIdx === idx;
                
                return (
                  <button
                    key={idx}
                    className={`rawsight-tab-btn ${isActive ? 'active' : ''} ${isItemDecoding ? 'decoding' : ''}`}
                    onClick={() => setSelectedTxIdx(idx)}
                  >
                    Tx {idx + 1} {isItemDecoding ? '⏳' : ''}
                  </button>
                );
              })}
            </div>
          )}

          {/* Decoding Progress Mode */}
          {currentTxStatus === 'decoding' && (
            <div className="rawsight-loading">
              <div className="rawsight-spinner"></div>
              <div>
                <p className="rawsight-loading-title">
                  Interpreting Transaction {batchSize > 1 ? selectedTxIdx + 1 : ''}...
                </p>
                <p className="rawsight-loading-subtitle">
                  Fetching IDL & parsing data payloads
                </p>
              </div>
            </div>
          )}

          {/* Decoded Output Mode */}
          {currentTxStatus === 'decoded' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {decodedInstructions.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-secondary)' }}>
                  No instructions found in this transaction.
                </div>
              ) : (
                decodedInstructions.map((ix, idx) => {
                  const isFallback = ix.instructionName === 'Unknown Instruction';
                  
                  return (
                    <div key={idx} className="rawsight-instruction-item">
                      
                      {/* Program Metadata Block */}
                      <div className="rawsight-program-info">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className="rawsight-program-label">Program</span>
                          {isFallback && (
                            <span 
                              className="rawsight-badge-tag" 
                              style={{ 
                                background: ix.errorType === 'rpc_error' ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)', 
                                color: ix.errorType === 'rpc_error' ? '#f87171' : '#fbbf24', 
                                border: `1px solid ${ix.errorType === 'rpc_error' ? 'rgba(239,68,68,0.25)' : 'rgba(245,158,11,0.25)'}`, 
                                fontSize: '8px' 
                              }}
                            >
                              {ix.errorType === 'rpc_error' ? 'RPC Error' : 'No IDL Found'}
                            </span>
                          )}
                        </div>
                        <span className="rawsight-program-name">{ix.programName || 'Unknown Program'}</span>
                        <span className="rawsight-program-address">{ix.programId}</span>
                      </div>

                      {/* Instruction Name */}
                      <div>
                        <p className="rawsight-section-title">Instruction Action</p>
                        <h3 className={`rawsight-ix-name ${isFallback ? 'unknown' : ''}`}>
                          {ix.instructionName}
                        </h3>
                      </div>

                      {/* Fallback Notice for missing IDLs */}
                      {isFallback && (
                        <div 
                          className="rawsight-fallback-banner"
                          style={ix.errorType === 'rpc_error' ? { 
                            borderColor: 'rgba(239,68,68,0.25)', 
                            color: '#f87171', 
                            backgroundColor: 'rgba(239,68,68,0.05)' 
                          } : {}}
                        >
                          {ix.errorType === 'rpc_error'
                            ? 'RPC connection issue — check your RPC endpoint in Settings. Standard decoding is unavailable. Showing raw transaction hex below.'
                            : 'IDL was not found for this program. Standard decoding is unavailable. Showing raw transaction hex below.'}
                        </div>
                      )}

                      {/* Arguments Section */}
                      <div>
                        <p className="rawsight-section-title">
                          {isFallback ? 'Raw Data Hex' : 'Arguments (Data)'}
                        </p>
                        {isFallback ? (
                          <div className="rawsight-hex-box">
                            {ix.args?.rawDataHex || 'No instruction data payload'}
                          </div>
                        ) : (
                          <pre className="rawsight-args-pre">
                            {JSON.stringify(ix.args, null, 2)}
                          </pre>
                        )}
                      </div>

                      {/* Accounts Section */}
                      <div>
                        <p className="rawsight-section-title">Accounts Involved</p>
                        <div className="rawsight-accounts-list">
                          {ix.accounts.map((acc, accIdx) => (
                            <div key={accIdx} className="rawsight-account-row">
                              <div className="rawsight-account-identity">
                                <span className="rawsight-account-name">
                                  {acc.name || `Account #${accIdx}`}
                                </span>
                                <AccountPubkey pubkey={acc.pubkey} />
                              </div>
                              <div className="rawsight-account-badges">
                                {acc.isSigner && (
                                  <span className="rawsight-badge-tag signer">Signer</span>
                                )}
                                {acc.isWritable && (
                                  <span className="rawsight-badge-tag writable">Writable</span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>
                  );
                })
              )}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="rawsight-footer">
          <button className="rawsight-footer-btn" onClick={onClear}>
            Dismiss Panel
          </button>
        </div>

      </div>
    </div>
  );
};
