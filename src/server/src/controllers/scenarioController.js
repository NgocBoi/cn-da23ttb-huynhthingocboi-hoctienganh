import * as scenarioService from '../services/scenarioService.js';

/**
 * @route   GET /api/scenarios
 * @desc    Lấy danh sách các tình huống giao tiếp theo bộ lọc
 * @access  Public / Optional Auth
 */
export const getScenarios = async (req, res, next) => {
  try {
    const { category, cefrLevel, search, isCustom } = req.query;
    const userId = req.user?._id;

    const scenarios = await scenarioService.getAllScenarios({
      category,
      cefrLevel,
      search,
      isCustom,
      userId
    });

    res.status(200).json({
      status: 'success',
      total: scenarios.length,
      data: {
        scenarios
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/scenarios/:id
 * @desc    Lấy chi tiết tình huống theo ID hoặc slug (vai trò, bối cảnh, 5 từ vựng mẫu, mục tiêu)
 * @access  Public / Optional Auth
 */
export const getScenarioById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const scenario = await scenarioService.getScenarioById(id);

    res.status(200).json({
      status: 'success',
      data: {
        scenario
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/scenarios
 * @desc    Tạo tình huống giao tiếp tùy chỉnh do người học tự tạo (FR-3.4)
 * @access  Private
 */
export const createScenario = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const newScenario = await scenarioService.createCustomScenario(userId, req.body);

    res.status(201).json({
      status: 'success',
      message: 'Tạo tình huống tùy chỉnh thành công.',
      data: {
        scenario: newScenario
      }
    });
  } catch (error) {
    next(error);
  }
};

