# LATTIVANE | Measuring documented adoption of post-quantum transaction authorization

Research paper 1.0 · December 2026 · Data cut-off December 18, 2026

## Abstract

Across 100 tracked blockchain networks, the December 18 snapshot records a mainnet option in five cases and a native default in one. The resulting share is 6/53 (11.3%) among classified networks. The evidence base leaves 47 networks unresolved. This paper defines the denominator, explains a change between consecutive snapshots and provides a way to reproduce the result.

## What counts as evidence?

The observation is one network at one review date. The question is whether a user can authorize a transaction through a documented post-quantum path. A standard defines a mechanism. A proposal describes intent. A deployment record must establish where the mechanism is available and which users can use it.

For example, the Arbitrum DAO describes the [Security Council](https://docs.arbitrum.foundation/concepts/security-council) as an emergency governance body. Its procedures alone cannot establish what an ordinary Arbitrum One account can use to sign a transfer. ARB therefore remains an open question in this dataset. A useful next submission would identify a supported account type, a production version and its user-facing transaction documentation.

## Results and denominator

| Recorded stage | Networks | Included in numerator |
| --- | ---: | --- |
| Native default | 1 | Yes |
| Mainnet option | 5 | Yes |
| Testing | 6 | No |
| Proposal | 41 | No |
| No initiative evidenced | 0 | No |
| Unclassified | 47 | Excluded from both counts |

The index gives each classified network equal weight. It measures neither transaction volume nor how many wallets have enabled an option. A stage of zero requires a review decision. A missing stage represents an unresolved question. If no networks are classified, the share is undefined.

Three quantities answer different questions.

- **53% coverage** describes the fraction with a recorded decision.
- **11.3% among classified networks** describes the index value.
- **6% of the tracked list** describes the fraction with a recorded mainnet path across the full sample. Unknown cases remain unresolved.

## Why the percentage moved

| Review | Classified | Mainnet option or default | Share |
| --- | ---: | ---: | ---: |
| December 17, build 2.2.0 | 52 | 6 | 11.5% |
| December 18 | 53 | 6 | 11.3% |

Joining the [archive](data/history.csv) to the [evidence table](data/2026-12-18.csv) by ticker yields one changed stage. HASH (Provenance Blockchain) moved from unclassified to proposal. The denominator grew while the numerator stayed fixed. The decline in the displayed share does not establish a withdrawal of support.

## Reproduction and review

Run the [SDK examples](sdk/README.md) from a versioned checkout. Compare each selected ticker with its source links in the [register](data/sources.csv). Record the document version, relevant section, network environment and review date. For a discrepancy, submit a [correction](CONTRIBUTING.md) with the old and proposed values. Preserve earlier snapshots.

The [methodology](METHODOLOGY.md) defines the stages. For terminology see NIST [FIPS 204](https://csrc.nist.gov/pubs/fips/204/final) and [FIPS 205](https://csrc.nist.gov/pubs/fips/205/final). A standards reference alone cannot establish network adoption.

## Limitations

This is a selected sample. Documentation quality varies and the unresolved subset may differ systematically from reviewed networks. Optional paths may require specific wallets or scripts. Historical labels are inherited from published builds. Reproducing the arithmetic does not validate every source or constitute a security audit. Links may change. Cite the snapshot date and repository revision when using these results.
