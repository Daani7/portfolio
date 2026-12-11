require "test_helper"

class PortfolioTest < ActionDispatch::IntegrationTest
  test "renders portfolio home page with all flagship links" do
    get root_url
    assert_response :success
    assert_select "h1.hero-title"
    assert_includes response.body, "https://github.com/Daani7"
    assert_includes response.body, "https://www.linkedin.com/in/dani-derbala-212320273/"
    assert_includes response.body, "https://insight-nexus.fr/"
    assert_includes response.body, "https://studio.insight-nexus.fr/"
    assert_includes response.body, "https://insight-nexus.fr/applications/insight"
    assert_includes response.body, "https://insight-nexus.fr/applications/orbit"
    assert_includes response.body, "Argoat#001"
  end

  test "accepts valid contact submission" do
    post "/contact", params: {
      name: "Alice Martin",
      email: "alice@example.com",
      subject: "Projet Full-Stack",
      message: "Bonjour Dani, discutons d'une opportunité."
    }, as: :json

    assert_response :created
    body = JSON.parse(response.body)
    assert_equal true, body["ok"]
  end

  test "rejects invalid contact submission" do
    post "/contact", params: { name: "", email: "not-an-email", message: "" }, as: :json
    assert_response :unprocessable_entity
    body = JSON.parse(response.body)
    assert_equal false, body["ok"]
  end
end
