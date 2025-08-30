// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IDuckToken
 * @notice Interface for the DUCK token contract
 * @dev This interface defines the functions that the DUCK token contract must implement
 */
interface IDuckToken {
    /**
     * @notice Transfer tokens from one address to another
     * @param to The address to transfer tokens to
     * @param amount The amount of tokens to transfer
     * @return success Whether the transfer was successful
     */
    function transfer(address to, uint256 amount) external returns (bool success);

    /**
     * @notice Transfer tokens from one address to another using allowance
     * @param from The address to transfer tokens from
     * @param to The address to transfer tokens to
     * @param amount The amount of tokens to transfer
     * @return success Whether the transfer was successful
     */
    function transferFrom(address from, address to, uint256 amount) external returns (bool success);

    /**
     * @notice Approve an address to spend tokens on behalf of the caller
     * @param spender The address to approve
     * @param amount The amount of tokens to approve
     * @return success Whether the approval was successful
     */
    function approve(address spender, uint256 amount) external returns (bool success);

    /**
     * @notice Get the balance of tokens for an address
     * @param account The address to get the balance for
     * @return The balance of tokens
     */
    function balanceOf(address account) external view returns (uint256);

    /**
     * @notice Get the allowance given to a spender by an owner
     * @param owner The address that owns the tokens
     * @param spender The address that can spend the tokens
     * @return The amount of tokens the spender can spend
     */
    function allowance(address owner, address spender) external view returns (uint256);

    /**
     * @notice Mint new tokens to an address
     * @param to The address to mint tokens to
     * @param amount The amount of tokens to mint
     */
    function mint(address to, uint256 amount) external;

    /**
     * @notice Burn tokens from an address
     * @param from The address to burn tokens from
     * @param amount The amount of tokens to burn
     */
    function burn(address from, uint256 amount) external;
}
