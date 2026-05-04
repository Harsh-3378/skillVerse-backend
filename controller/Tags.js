const Tag = require("../models/tags");

//create tag ka handler function

exports.createTag = async (req, res) => {
  try {
    //fetch data from request's body
    const { name, description } = req.body;

    //data validation
    if (!name || !description) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    //create tag entry in db
    const tagDetails = await Tag.create({
      name: name,
      description: description,
    });
    console.log(tagDetails);

    return res.status(200).json({
      success: true,
      message: "Tag created successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

//getAllTags handler function

exports.showAllTags = async (req, res) => {
  try {
    const allTags = await Tag.find({}, { name: true, description: true }); // varify the there are name and description present or not
    res.status(200).json({
      success: true,
      data: allTags,
      message: "all tags return successfuly",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
