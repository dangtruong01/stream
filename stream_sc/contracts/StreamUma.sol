// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./interfaces/IOptimisticOracleV2.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "./StreamConditionalMarket.sol";

/**
 * @title StreamUma
 * @dev UMA Oracle integration for Stream prediction market platform
 */
contract StreamUma is Ownable {
    // UMA Optimistic Oracle V2
    IOptimisticOracleV2 public optimisticOracle;

    // For Stream platform, supporting YES/NO questions
    bytes32 public constant IDENTIFIER = bytes32("YES_OR_NO_QUERY");

    // Stream Conditional Market contract
    StreamConditionalMarket public streamMarket;

    // Question data structure
    struct QuestionData {
        string creator;           // Creator address
        string marketId;         // Market ID in Stream platform
        bytes ancillaryData;     // Question data for UMA
        uint256 requestTime;     // Time when request was made
        bool resolved;           // Whether question has been resolved
        bool resultAvailable;    // Whether UMA has provided a result
        int256 result;           // UMA oracle result (1 = YES, 0 = NO)
    }

    // Configuration
    uint256 public liveness;      // Oracle liveness period in seconds
    uint256 public reward;        // Reward for correct oracle responses
    uint256 public bond;          // Bond required for oracle requests
    IERC20 public bondCurrency;  // Currency used for bonds and rewards

    // State
    mapping(bytes32 => QuestionData) public questions;
    mapping(string => bytes32) public marketIdToQuestionId; // marketId => questionId

    // Events
    event QuestionInitialized(
        bytes32 indexed questionId,
        string indexed marketId,
        bytes ancillaryData,
        uint256 requestTime
    );

    event QuestionSettled(
        bytes32 indexed questionId,
        string indexed marketId,
        int256 result
    );

    event MarketResolved(
        string indexed marketId,
        bool winner
    );

    // Custom errors
    error QuestionAlreadyExists();
    error QuestionNotFound();
    error QuestionNotResolved();
    error MarketNotFound();
    error InvalidResult();

    constructor(
        address _optimisticOracle,
        address _streamMarket,
        address _bondCurrency,
        uint256 _liveness,
        uint256 _reward,
        uint256 _bond
    ) Ownable(msg.sender) {
        optimisticOracle = IOptimisticOracleV2(_optimisticOracle);
        streamMarket = StreamConditionalMarket(_streamMarket);
        bondCurrency = IERC20(_bondCurrency);
        liveness = _liveness;
        reward = _reward;
        bond = _bond;
    }

    /**
     * @dev Submit a data request to the UMA Optimistic Oracle
     * @param creator Address of market creator
     * @param marketId Market ID in Stream platform
     * @param ancillaryString Question formatted for UMA oracle
     * @return questionId Generated question ID
     */
    function requestData(
        string calldata creator,
        string calldata marketId,
        string calldata ancillaryString
    ) external onlyOwner returns (bytes32 questionId) {
        questionId = keccak256(abi.encodePacked(marketId, block.timestamp));

        // Ensure question doesn't already exist
        if (questions[questionId].ancillaryData.length != 0) {
            revert QuestionAlreadyExists();
        }

        // Ensure market exists in Stream platform
        if (!streamMarket.marketExists(marketId)) {
            revert MarketNotFound();
        }

        uint256 requestTime = block.timestamp;
        bytes memory ancillaryData = bytes(ancillaryString);

        // Save question data
        questions[questionId] = QuestionData({
            creator: creator,
            marketId: marketId,
            ancillaryData: ancillaryData,
            requestTime: requestTime,
            resolved: false,
            resultAvailable: false,
            result: 0
        });

        // Map market ID to question ID
        marketIdToQuestionId[marketId] = questionId;

        // Request price from UMA Oracle
        optimisticOracle.requestPrice(
            IDENTIFIER,
            requestTime,
            ancillaryData,
            bondCurrency,
            reward
        );

        // Set custom parameters
        optimisticOracle.setCustomLiveness(IDENTIFIER, requestTime, ancillaryData, liveness);
        optimisticOracle.setBond(IDENTIFIER, requestTime, ancillaryData, bond);

        emit QuestionInitialized(questionId, marketId, ancillaryData, requestTime);
    }

    /**
     * @dev Settle the UMA oracle request
     * @param questionId Question ID to settle
     */
    function settleRequest(bytes32 questionId) external onlyOwner {
        QuestionData storage question = questions[questionId];

        if (question.ancillaryData.length == 0) {
            revert QuestionNotFound();
        }

        // Settle with UMA Oracle
        optimisticOracle.settle(
            address(this),
            IDENTIFIER,
            question.requestTime,
            question.ancillaryData
        );

        // Get the result
        int256 result = optimisticOracle.getRequest(
            address(this),
            IDENTIFIER,
            question.requestTime,
            question.ancillaryData
        ).resolvedPrice;

        // Update question state
        question.resolved = true;
        question.resultAvailable = true;
        question.result = result;

        emit QuestionSettled(questionId, question.marketId, result);
    }

    /**
     * @dev Resolve the market in Stream platform based on UMA oracle result
     * @param marketId Market ID to resolve
     */
    function resolveMarket(string calldata marketId) external onlyOwner {
        bytes32 questionId = marketIdToQuestionId[marketId];
        QuestionData memory question = questions[questionId];

        if (question.ancillaryData.length == 0) {
            revert QuestionNotFound();
        }

        if (!question.resultAvailable) {
            revert QuestionNotResolved();
        }

        // Convert UMA result to boolean (1 = YES/true, 0 = NO/false)
        bool winner;
        if (question.result == 1e18) { // UMA returns 1e18 for YES
            winner = true;
        } else if (question.result == 0) { // UMA returns 0 for NO
            winner = false;
        } else {
            revert InvalidResult();
        }

        // Resolve market in Stream platform
        streamMarket.claimReward(marketId, winner);

        emit MarketResolved(marketId, winner);
    }

    /**
     * @dev Get settled data for a question
     * @param questionId Question ID
     * @return Oracle result
     */
    function getSettledData(bytes32 questionId) external view returns (int256) {
        QuestionData memory question = questions[questionId];

        if (question.ancillaryData.length == 0) {
            revert QuestionNotFound();
        }

        if (!question.resultAvailable) {
            revert QuestionNotResolved();
        }

        return question.result;
    }

    /**
     * @dev Get state of oracle request
     * @param questionId Question ID
     * @return Current state of the oracle request
     */
    function getState(bytes32 questionId) external view returns (IOptimisticOracleV2.State) {
        QuestionData memory question = questions[questionId];

        if (question.ancillaryData.length == 0) {
            revert QuestionNotFound();
        }

        return optimisticOracle.getState(
            address(this),
            IDENTIFIER,
            question.requestTime,
            question.ancillaryData
        );
    }

    /**
     * @dev Get question data by market ID
     * @param marketId Market ID
     * @return Question data
     */
    function getQuestionByMarketId(string calldata marketId)
        external view returns (QuestionData memory) {
        bytes32 questionId = marketIdToQuestionId[marketId];
        return questions[questionId];
    }

    /**
     * @dev Check if market can be resolved (UMA oracle has provided result)
     * @param marketId Market ID
     * @return True if market can be resolved
     */
    function canResolveMarket(string calldata marketId) external view returns (bool) {
        bytes32 questionId = marketIdToQuestionId[marketId];
        QuestionData memory question = questions[questionId];

        return question.resultAvailable && !question.resolved;
    }

    // Admin functions for updating configuration

    /**
     * @dev Update liveness period
     * @param _liveness New liveness period in seconds
     */
    function setLiveness(uint256 _liveness) external onlyOwner {
        liveness = _liveness;
    }

    /**
     * @dev Update reward amount
     * @param _reward New reward amount
     */
    function setReward(uint256 _reward) external onlyOwner {
        reward = _reward;
    }

    /**
     * @dev Update bond currency
     * @param _bondCurrency New bond currency address
     */
    function setBondCurrency(address _bondCurrency) external onlyOwner {
        bondCurrency = IERC20(_bondCurrency);
    }

    /**
     * @dev Update bond amount
     * @param _bond New bond amount
     */
    function setBond(uint256 _bond) external onlyOwner {
        bond = _bond;
    }

    /**
     * @dev Update optimistic oracle address
     * @param _optimisticOracle New oracle address
     */
    function setOptimisticOracle(address _optimisticOracle) external onlyOwner {
        optimisticOracle = IOptimisticOracleV2(_optimisticOracle);
    }

    /**
     * @dev Update Stream market contract address
     * @param _streamMarket New Stream market address
     */
    function setStreamMarket(address _streamMarket) external onlyOwner {
        streamMarket = StreamConditionalMarket(_streamMarket);
    }

    /**
     * @dev Emergency function to withdraw tokens
     * @param token Token address
     * @param amount Amount to withdraw
     * @param to Recipient address
     */
    function emergencyWithdraw(address token, uint256 amount, address to) external onlyOwner {
        IERC20(token).transfer(to, amount);
    }
}