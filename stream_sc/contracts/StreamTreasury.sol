// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * @title StreamTreasury
 * @dev Multi-token treasury contract for Stream prediction market platform
 */
contract StreamTreasury is Ownable, EIP712, ReentrancyGuard {
    using SafeERC20 for IERC20;
    using ECDSA for bytes32;

    // Error codes
    error InsufficientBalance();
    error DeadlineExpired();
    error InvalidAdminSignature();
    error TokenNotSupported();
    error WithdrawalAlreadyProcessed();

    // Treasury data for each supported token
    struct TreasuryData {
        IERC20 token;
        string coinName;
        bool isSupported;
        uint256 totalBalance;
    }

    // Withdrawal data structure for signature verification
    struct WithdrawData {
        string withdrawId;
        address from;
        uint256 amount;
        address to;
        uint256 deadline;
        address tokenAddress;
    }

    // State variables
    mapping(address => TreasuryData) public treasuries;
    mapping(address => mapping(address => uint256)) public userBalances; // token => user => balance
    mapping(string => bool) public processedWithdrawals;

    address[] public supportedTokens;
    address public adminSigner;

    // Type hash for EIP-712
    bytes32 private constant WITHDRAW_TYPEHASH = keccak256(
        "WithdrawData(string withdrawId,address from,uint256 amount,address to,uint256 deadline,address tokenAddress)"
    );

    // Events
    event NewTreasuryEvent(address indexed tokenAddress, string coinName);
    event DepositEvent(address indexed owner, address indexed token, string coin, uint256 amount);
    event WithdrawEvent(
        string indexed withdrawId,
        address indexed owner,
        address indexed token,
        string coin,
        uint256 amount
    );

    constructor(address _adminSigner)
        EIP712("StreamTreasury", "1")
        Ownable(msg.sender)
    {
        adminSigner = _adminSigner;
    }

    /**
     * @dev Create a new treasury for a specific token (admin only)
     * @param token The ERC20 token address
     * @param coinName The name/symbol of the coin
     */
    function newTreasury(address token, string memory coinName) external onlyOwner {
        require(!treasuries[token].isSupported, "Token already supported");

        treasuries[token] = TreasuryData({
            token: IERC20(token),
            coinName: coinName,
            isSupported: true,
            totalBalance: 0
        });

        supportedTokens.push(token);
        emit NewTreasuryEvent(token, coinName);
    }

    /**
     * @dev Deposit tokens into the treasury
     * @param token The token address to deposit
     * @param amount The amount to deposit
     */
    function deposit(address token, uint256 amount) external nonReentrant {
        if (!treasuries[token].isSupported) revert TokenNotSupported();
        if (amount == 0) revert InsufficientBalance();

        TreasuryData storage treasury = treasuries[token];

        // Transfer tokens from user to contract
        treasury.token.safeTransferFrom(msg.sender, address(this), amount);

        // Update balances
        userBalances[token][msg.sender] += amount;
        treasury.totalBalance += amount;

        emit DepositEvent(msg.sender, token, treasury.coinName, amount);
    }

    /**
     * @dev Withdraw tokens from treasury with admin signature
     * @param withdrawId Unique withdrawal identifier
     * @param amount Amount to withdraw
     * @param to Recipient address
     * @param deadline Signature deadline
     * @param tokenAddress Token to withdraw
     * @param adminSignature Admin's signature
     */
    function withdraw(
        string memory withdrawId,
        uint256 amount,
        address to,
        uint256 deadline,
        address tokenAddress,
        bytes memory adminSignature
    ) external nonReentrant {
        if (block.timestamp > deadline) revert DeadlineExpired();
        if (processedWithdrawals[withdrawId]) revert WithdrawalAlreadyProcessed();
        if (!treasuries[tokenAddress].isSupported) revert TokenNotSupported();
        if (userBalances[tokenAddress][msg.sender] < amount) revert InsufficientBalance();

        // Verify admin signature
        WithdrawData memory withdrawData = WithdrawData({
            withdrawId: withdrawId,
            from: msg.sender,
            amount: amount,
            to: to,
            deadline: deadline,
            tokenAddress: tokenAddress
        });

        bytes32 structHash = keccak256(abi.encode(
            WITHDRAW_TYPEHASH,
            keccak256(bytes(withdrawData.withdrawId)),
            withdrawData.from,
            withdrawData.amount,
            withdrawData.to,
            withdrawData.deadline,
            withdrawData.tokenAddress
        ));

        bytes32 hash = _hashTypedDataV4(structHash);
        address recoveredSigner = hash.recover(adminSignature);

        if (recoveredSigner != adminSigner) revert InvalidAdminSignature();

        // Mark withdrawal as processed
        processedWithdrawals[withdrawId] = true;

        // Update balances
        userBalances[tokenAddress][msg.sender] -= amount;
        treasuries[tokenAddress].totalBalance -= amount;

        // Transfer tokens
        treasuries[tokenAddress].token.safeTransfer(to, amount);

        emit WithdrawEvent(
            withdrawId,
            to,
            tokenAddress,
            treasuries[tokenAddress].coinName,
            amount
        );
    }

    /**
     * @dev Get user balance for a specific token
     * @param token Token address
     * @param user User address
     * @return User's balance
     */
    function getBalance(address token, address user) external view returns (uint256) {
        return userBalances[token][user];
    }

    /**
     * @dev Get treasury information for a token
     * @param token Token address
     * @return Treasury data
     */
    function getTreasuryInfo(address token) external view returns (TreasuryData memory) {
        return treasuries[token];
    }

    /**
     * @dev Get all supported tokens
     * @return Array of supported token addresses
     */
    function getSupportedTokens() external view returns (address[] memory) {
        return supportedTokens;
    }

    /**
     * @dev Update admin signer (owner only)
     * @param newAdminSigner New admin signer address
     */
    function updateAdminSigner(address newAdminSigner) external onlyOwner {
        adminSigner = newAdminSigner;
    }

    /**
     * @dev Emergency withdraw function (owner only)
     * @param token Token to withdraw
     * @param amount Amount to withdraw
     * @param to Recipient address
     */
    function emergencyWithdraw(address token, uint256 amount, address to) external onlyOwner {
        if (!treasuries[token].isSupported) revert TokenNotSupported();
        treasuries[token].token.safeTransfer(to, amount);
    }
}